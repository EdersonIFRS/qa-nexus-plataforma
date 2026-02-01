import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/requestValidator';
import { createWorkflowSchema, updateWorkflowSchema } from '../utils/validationSchemas';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Get workflows for a team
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

  const workflows = await prisma.workflow.findMany({
    where: { teamId: teamId as string },
    include: {
      stages: {
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
        },
        orderBy: {
          order: 'asc',
        },
      },
      _count: {
        select: {
          executions: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: workflows.map(w => ({
      ...w,
      executionCount: w._count.executions,
    })),
  });
}));

// Get workflow by ID
router.get('/:id', authenticate, asyncHandler(async (req, res) => {
  const { id } = req.params;

  const workflow = await prisma.workflow.findUnique({
    where: { id },
    include: {
      stages: {
        include: {
          agent: true,
        },
        orderBy: {
          order: 'asc',
        },
      },
      team: {
        include: {
          members: {
            where: { userId: req.user!.id },
          },
        },
      },
      _count: {
        select: { executions: true },
      },
    },
  });

  if (!workflow) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }

  if (workflow.team.members.length === 0) {
    return res.status(403).json({ success: false, error: 'Not a member of this team' });
  }

  res.json({
    success: true,
    data: {
      ...workflow,
      executionCount: workflow._count.executions,
    },
  });
}));

// Create workflow
router.post('/', authenticate, validateBody(createWorkflowSchema), asyncHandler(async (req, res) => {
  const { teamId, name, description, triggers, stages } = req.body;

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
    include: { _count: { select: { workflows: true } } },
  });

  if (team && team._count.workflows >= team.maxWorkflows) {
    return res.status(403).json({ success: false, error: 'Workflow limit reached' });
  }

  const workflow = await prisma.workflow.create({
    data: {
      teamId,
      name,
      description,
      triggers: triggers || [],
      stages: {
        create: stages.map((stage: any, index: number) => ({
          agentId: stage.agentId,
          name: stage.name || `Stage ${index + 1}`,
          order: stage.order || index + 1,
          conditions: stage.conditions || [],
          onFailure: stage.onFailure || 'STOP',
        })),
      },
    },
    include: {
      stages: {
        include: { agent: true },
        orderBy: { order: 'asc' },
      },
    },
  });

  res.status(201).json({ success: true, data: workflow });
}));

// Update workflow
router.patch('/:id', authenticate, validateBody(updateWorkflowSchema), asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, status, triggers, stages } = req.body;

  const workflow = await prisma.workflow.findUnique({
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

  if (!workflow) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }

  if (workflow.team.members.length === 0) {
    return res.status(403).json({ success: false, error: 'Not a member of this team' });
  }

  const updated = await prisma.workflow.update({
    where: { id },
    data: {
      name,
      description,
      status,
      triggers,
    },
    include: {
      stages: {
        include: { agent: true },
        orderBy: { order: 'asc' },
      },
    },
  });

  res.json({ success: true, data: updated });
}));

// Delete workflow
router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const { id } = req.params;

  const workflow = await prisma.workflow.findUnique({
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

  if (!workflow) {
    return res.status(404).json({ success: false, error: 'Workflow not found' });
  }

  if (workflow.team.members.length === 0) {
    return res.status(403).json({ success: false, error: 'Not a member of this team' });
  }

  await prisma.workflow.delete({ where: { id } });

  res.json({ success: true, message: 'Workflow deleted successfully' });
}));

export default router;
