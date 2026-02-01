import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { config } from '../config';

const router = Router();
const prisma = new PrismaClient();
const stripe = new Stripe(config.stripe.secretKey, { apiVersion: '2023-10-16' });

// Get billing info for a team
router.get('/', authenticate, asyncHandler(async (req, res) => {
  const { teamId } = req.query;

  if (!teamId) {
    return res.status(400).json({ success: false, error: 'teamId is required' });
  }

  const membership = await prisma.teamMember.findUnique({
    where: {
      teamId_userId: {
        teamId: teamId as string,
        userId: req.user!.id,
      },
    },
  });

  if (!membership) {
    return res.status(403).json({ success: false, error: 'Not a member of this team' });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId as string },
    select: {
      id: true,
      plan: true,
      stripeCustomerId: true,
      stripeSubscriptionId: true,
      maxAgents: true,
      maxWorkflows: true,
      maxExecutions: true,
      maxMembers: true,
      currentExecutions: true,
    },
  });

  if (!team) {
    return res.status(404).json({ success: false, error: 'Team not found' });
  }

  // Get subscription details from Stripe if exists
  let subscription = null;
  if (team.stripeSubscriptionId) {
    try {
      subscription = await stripe.subscriptions.retrieve(team.stripeSubscriptionId);
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    }
  }

  res.json({
    success: true,
    data: {
      plan: team.plan,
      limits: {
        agents: team.maxAgents,
        workflows: team.maxWorkflows,
        executions: team.maxExecutions,
        members: team.maxMembers,
      },
      usage: {
        executions: team.currentExecutions,
      },
      subscription: subscription ? {
        status: subscription.status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      } : null,
    },
  });
}));

// Create checkout session
router.post('/checkout', authenticate, asyncHandler(async (req, res) => {
  const { teamId, priceId } = req.body;

  const membership = await prisma.teamMember.findUnique({
    where: {
      teamId_userId: {
        teamId,
        userId: req.user!.id,
      },
    },
  });

  if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
    return res.status(403).json({ success: false, error: 'Insufficient permissions' });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
  });

  if (!team) {
    return res.status(404).json({ success: false, error: 'Team not found' });
  }

  // Create Stripe customer if not exists
  let customerId = team.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      name: team.name,
      metadata: {
        teamId: team.id,
      },
    });
    customerId = customer.id;

    await prisma.team.update({
      where: { id: teamId },
      data: { stripeCustomerId: customerId },
    });
  }

  // Create checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${config.frontendUrl}/teams/${teamId}/billing?success=true`,
    cancel_url: `${config.frontendUrl}/teams/${teamId}/billing?canceled=true`,
    subscription_data: {
      metadata: {
        teamId: team.id,
      },
    },
  });

  res.json({ success: true, data: { url: session.url } });
}));

// Stripe webhook
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const payload = req.body;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      JSON.stringify(payload),
      sig,
      config.stripe.webhookSecret
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log(`📬 Stripe webhook: ${event.type}`);

  // Handle events
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const teamId = session.subscription_data?.metadata?.teamId;
      const subscriptionId = session.subscription;

      if (teamId && subscriptionId) {
        // Update team with subscription
        await prisma.team.update({
          where: { id: teamId },
          data: {
            stripeSubscriptionId: subscriptionId as string,
            plan: 'STARTER', // TODO: Determine plan from price
            maxAgents: 3,
            maxWorkflows: 5,
            maxExecutions: 1000,
            maxMembers: 3,
          },
        });
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      console.error('Payment failed:', invoice.id);
      // TODO: Send notification to team
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const teamId = subscription.metadata?.teamId;

      if (teamId) {
        // Downgrade to free plan
        await prisma.team.update({
          where: { id: teamId },
          data: {
            plan: 'FREE',
            stripeSubscriptionId: null,
            maxAgents: 1,
            maxWorkflows: 2,
            maxExecutions: 100,
            maxMembers: 2,
          },
        });
      }
      break;
    }
  }

  res.json({ received: true });
});

export default router;
