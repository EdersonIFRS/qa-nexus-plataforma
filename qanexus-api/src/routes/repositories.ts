import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/requestValidator';
import { connectRepositorySchema } from '../utils/validationSchemas';
import { asyncHandler } from '../middleware/errorHandler';
import { Octokit } from '@octokit/rest';
import { config } from '../config';

const router = Router();
const prisma = new PrismaClient();

// Get repositories for a team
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

  const repositories = await prisma.repository.findMany({
    where: { teamId: teamId as string },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ success: true, data: repositories });
}));

// Connect repository
router.post('/', authenticate, validateBody(connectRepositorySchema), asyncHandler(async (req, res) => {
  const { teamId, ...repoData } = req.body;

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

  // Setup webhook for GitHub
  let webhookId: string | undefined;
  let webhookSecret: string | undefined;

  if (repoData.provider === 'GITHUB' && config.github.appId) {
    try {
      const octokit = new Octokit({ auth: config.github.privateKey, appId: config.github.appId });
      const [owner, repo] = repoData.fullName.split('/');

      // Create webhook
      const { data: webhook } = await octokit.repos.createWebhook({
        owner,
        repo,
        config: {
          url: `${config.apiUrl}/api/webhooks/github`,
          content_type: 'json',
          secret: config.github.webhookSecret,
        },
        events: ['pull_request', 'push'],
      });

      webhookId = webhook.id.toString();
      webhookSecret = config.github.webhookSecret;
    } catch (error) {
      console.error('Failed to create webhook:', error);
    }
  }

  const repository = await prisma.repository.create({
    data: {
      teamId,
      ...repoData,
      webhookId,
      webhookSecret,
    },
  });

  res.status(201).json({ success: true, data: repository });
}));

// Disconnect repository
router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const { id } = req.params;

  const repository = await prisma.repository.findUnique({
    where: { id },
    include: {
      team: {
        include: {
          members: {
            where: { userId: req.user!.id },
          },
        },
      },
    },
  });

  if (!repository) {
    return res.status(404).json({ success: false, error: 'Repository not found' });
  }

  if (repository.team.members.length === 0) {
    return res.status(403).json({ success: false, error: 'Not a member of this team' });
  }

  // Remove webhook if exists
  if (repository.webhookId && repository.provider === 'GITHUB') {
    try {
      const octokit = new Octokit({ auth: config.github.privateKey, appId: config.github.appId });
      const [owner, repo] = repository.fullName.split('/');

      await octokit.repos.deleteWebhook({
        owner,
        repo,
        hook_id: parseInt(repository.webhookId),
      });
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  }

  await prisma.repository.delete({ where: { id } });

  res.json({ success: true, message: 'Repository disconnected' });
}));

export default router;
