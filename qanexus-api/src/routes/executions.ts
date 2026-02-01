import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/requestValidator';
import { triggerExecutionSchema, executionFilterSchema } from '../utils/validationSchemas';
import { asyncHandler } from '../middleware/errorHandler';
import { QueueService } from '../services/queueService';

const router = Router();
const prisma = new PrismaClient();
const queueService = new QueueService();

// Get executions for a team
router.get(
  '/',
  authenticate,
  validateQuery(executionFilterSchema),
  asyncHandler(async (req, res) => {
    const { teamId, status, agentId, workflowId, page, limit } = req.query;

    if (!teamId) {
      return res.status(400).json({
        success: false,
        error: 'teamId is required',
      });
    }

    // Check if user is member
    const membership = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: teamId as string,
          userId: req.user!.id,
        },
      },
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const where: any = { teamId: teamId as string };
    if (status) where.status = status;
    if (agentId) where.agentId = agentId;
    if (workflowId) where.workflowId = workflowId;

    const [executions, total] = await Promise.all([
      prisma.execution.findMany({
        where,
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
          workflow: {
            select: {
              id: true,
              name: true,
            },
          },
          repository: {
            select: {
              id: true,
              name: true,
              fullName: true,
            },
          },
          _count: {
            select: {
              issues: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limitNum,
      }),
      prisma.execution.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        executions: executions.map(exec => ({
          id: exec.id,
          status: exec.status,
          score: exec.score,
          summary: exec.summary,
          branch: exec.branch,
          commitHash: exec.commitHash,
          prNumber: exec.prNumber,
          author: exec.author,
          startedAt: exec.startedAt,
          completedAt: exec.completedAt,
          duration: exec.duration,
          createdAt: exec.createdAt,
          agent: exec.agent,
          workflow: exec.workflow,
          repository: exec.repository,
          issuesCount: exec._count.issues,
        })),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  })
);

// Get dashboard metrics (must be before /:id route)
router.get(
  '/dashboard',
  authenticate,
  asyncHandler(async (req, res) => {
    const { teamId } = req.query;

    if (!teamId) {
      return res.status(400).json({
        success: false,
        error: 'teamId is required',
      });
    }

    // Check if user is member
    const membership = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: teamId as string,
          userId: req.user!.id,
        },
      },
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    // Get metrics in parallel
    const [
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      runningExecutions,
      totalIssues,
      recentExecutions,
      agentsStats,
    ] = await Promise.all([
      // Total executions
      prisma.execution.count({
        where: { teamId: teamId as string },
      }),
      // Successful executions
      prisma.execution.count({
        where: {
          teamId: teamId as string,
          status: 'COMPLETED',
        },
      }),
      // Failed executions
      prisma.execution.count({
        where: {
          teamId: teamId as string,
          status: 'FAILED',
        },
      }),
      // Running executions
      prisma.execution.count({
        where: {
          teamId: teamId as string,
          status: 'RUNNING',
        },
      }),
      // Total issues found
      prisma.issue.count({
        where: {
          execution: {
            teamId: teamId as string,
          },
        },
      }),
      // Recent executions
      prisma.execution.findMany({
        where: { teamId: teamId as string },
        include: {
          agent: {
            select: {
              name: true,
              type: true,
            },
          },
          repository: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      }),
      // Agents stats
      prisma.agent.findMany({
        where: { teamId: teamId as string },
        include: {
          _count: {
            select: {
              executions: true,
            },
          },
        },
      }),
    ]);

    const successRate = totalExecutions > 0 
      ? ((successfulExecutions / totalExecutions) * 100).toFixed(1)
      : '0.0';

    res.json({
      success: true,
      data: {
        metrics: {
          totalExecutions,
          successfulExecutions,
          failedExecutions,
          runningExecutions,
          totalIssues,
          successRate: parseFloat(successRate),
        },
        recentExecutions: recentExecutions.map(exec => ({
          id: exec.id,
          status: exec.status,
          agentName: exec.agent.name,
          agentType: exec.agent.type,
          repositoryName: exec.repository?.name || 'N/A',
          branch: exec.branch,
          duration: exec.duration,
          createdAt: exec.createdAt,
          completedAt: exec.completedAt,
        })),
        agentsStats: agentsStats.map(agent => ({
          id: agent.id,
          name: agent.name,
          type: agent.type,
          status: agent.status,
          executionsCount: agent._count.executions,
        })),
      },
    });
  })
);

// Get execution by ID
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const execution = await prisma.execution.findUnique({
      where: { id },
      include: {
        agent: true,
        workflow: {
          select: {
            id: true,
            name: true,
          },
        },
        repository: true,
        logs: {
          orderBy: {
            timestamp: 'asc',
          },
        },
        issues: {
          orderBy: {
            severity: 'asc',
          },
        },
        artifacts: true,
        team: {
          include: {
            members: {
              where: {
                userId: req.user!.id,
              },
            },
          },
        },
      },
    });

    if (!execution) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found',
      });
    }

    // Check if user is member of the team
    if (execution.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    res.json({
      success: true,
      data: execution,
    });
  })
);

// Trigger new execution
router.post(
  '/',
  authenticate,
  validateBody(triggerExecutionSchema),
  asyncHandler(async (req, res) => {
    const { workflowId, agentId, repositoryId, branch, commitHash, prNumber } = req.body;

    // Get agent
    const agent = await prisma.agent.findUnique({
      where: { id: agentId },
      include: {
        team: {
          include: {
            members: {
              where: {
                userId: req.user!.id,
              },
            },
          },
        },
      },
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found',
      });
    }

    // Check permissions
    if (agent.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    // Check execution limit
    const team = await prisma.team.findUnique({
      where: { id: agent.teamId },
    });

    if (team && team.currentExecutions >= team.maxExecutions) {
      // Check if we need to reset (monthly)
      const now = new Date();
      const resetDate = new Date(team.executionResetAt);
      const daysSinceReset = Math.floor((now.getTime() - resetDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceReset >= 30) {
        // Reset counter
        await prisma.team.update({
          where: { id: team.id },
          data: {
            currentExecutions: 0,
            executionResetAt: now,
          },
        });
      } else {
        return res.status(403).json({
          success: false,
          error: 'Execution limit reached for this billing period',
          code: 'LIMIT_EXCEEDED',
        });
      }
    }

    // Create execution
    const execution = await prisma.execution.create({
      data: {
        teamId: agent.teamId,
        workflowId,
        agentId,
        repositoryId,
        branch,
        commitHash,
        prNumber,
        status: 'PENDING',
      },
    });

    // Increment execution counter
    await prisma.team.update({
      where: { id: agent.teamId },
      data: {
        currentExecutions: { increment: 1 },
      },
    });

    // Add to queue
    await queueService.addAgentJob({
      executionId: execution.id,
      agentId,
      teamId: agent.teamId,
      repositoryId,
      commitHash,
      branch,
      prNumber,
    }, {
      priority: 1,
    });

    res.status(201).json({
      success: true,
      data: execution,
    });
  })
);

// Cancel execution
router.post(
  '/:id/cancel',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const execution = await prisma.execution.findUnique({
      where: { id },
      include: {
        team: {
          include: {
            members: {
              where: {
                userId: req.user!.id,
              },
            },
          },
        },
      },
    });

    if (!execution) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found',
      });
    }

    if (execution.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    // Can only cancel pending or running executions
    if (!['PENDING', 'QUEUED', 'RUNNING'].includes(execution.status)) {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel execution in current state',
      });
    }

    const updated = await prisma.execution.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        completedAt: new Date(),
      },
    });

    res.json({
      success: true,
      data: updated,
    });
  })
);

// Get execution logs
router.get(
  '/:id/logs',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const execution = await prisma.execution.findUnique({
      where: { id },
      include: {
        logs: {
          orderBy: {
            timestamp: 'asc',
          },
        },
        team: {
          include: {
            members: {
              where: {
                userId: req.user!.id,
              },
            },
          },
        },
      },
    });

    if (!execution) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found',
      });
    }

    if (execution.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    res.json({
      success: true,
      data: execution.logs,
    });
  })
);

// Get queue stats
router.get(
  '/queue/stats',
  authenticate,
  asyncHandler(async (req, res) => {
    const stats = await queueService.getStats();

    res.json({
      success: true,
      data: stats,
    });
  })
);

export default router;
