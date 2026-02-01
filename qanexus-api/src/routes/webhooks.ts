import { Router } from 'express';
import { createNodeMiddleware } from '@octokit/webhooks';
import { config } from '../config';
import { QueueService } from '../services/queueService';

const router = Router();
const queueService = new QueueService();

// GitHub webhook handler
router.post('/github', async (req, res) => {
  try {
    const signature = req.headers['x-hub-signature-256'] as string;
    const event = req.headers['x-github-event'] as string;
    const payload = req.body;

    // Verify webhook signature
    if (config.github.webhookSecret && signature) {
      const crypto = await import('crypto');
      const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', config.github.webhookSecret)
      .update(JSON.stringify(payload))
        .digest('hex');

      if (signature !== expectedSignature) {
        console.error('Invalid webhook signature');
        return res.status(401).json({ error: 'Invalid signature' });
      }
    }

    console.log(`📬 Received GitHub webhook: ${event}`);

    // Add to queue for processing
    await queueService.addWebhookJob({
      event,
      payload,
      signature: signature || '',
    });

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generic webhook for testing
router.post('/test', async (req, res) => {
  console.log('📬 Test webhook received:', req.body);
  res.json({ received: true, timestamp: new Date().toISOString() });
});

export default router;
