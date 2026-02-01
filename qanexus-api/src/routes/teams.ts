import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, requireTeamRole } from '../middleware/auth';
import { validateBody } from '../middleware/requestValidator';
import { createTeamSchema, updateTeamSchema, inviteMemberSchema } from '../utils/validationSchemas';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Get all teams for current user
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const memberships = await prisma.teamMember.findMany({
      where: { userId: req.user!.id },
      include: {
        team: {
          include: {
            _count: {
              select: {
                members: true,
                agents: true,
                workflows: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      data: memberships.map(m => ({
        ...m.team,
        role: m.role,
        stats: {
          members: m.team._count.members,
          agents: m.team._count.agents,
          workflows: m.team._count.workflows,
        },
      })),
    });
  })
);

// Get team by ID
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if user is member
    const membership = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: id,
          userId: req.user!.id,
        },
      },
      include: {
        team: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatarUrl: true,
                  },
                },
              },
            },
            _count: {
              select: {
                agents: true,
                workflows: true,
                repositories: true,
                executions: true,
              },
            },
          },
        },
      },
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        error: 'Team not found',
      });
    }

    res.json({
      success: true,
      data: {
        ...membership.team,
        role: membership.role,
        stats: {
          agents: membership.team._count.agents,
          workflows: membership.team._count.workflows,
          repositories: membership.team._count.repositories,
          executions: membership.team._count.executions,
        },
      },
    });
  })
);

// Create team
router.post(
  '/',
  authenticate,
  validateBody(createTeamSchema),
  asyncHandler(async (req, res) => {
    const { name, slug, description } = req.body;

    // Check if slug is available
    const existing = await prisma.team.findUnique({
      where: { slug },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Team slug already taken',
      });
    }

    // Create team with owner
    const team = await prisma.team.create({
      data: {
        name,
        slug,
        description,
        members: {
          create: {
            userId: req.user!.id,
            role: 'OWNER',
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: team,
    });
  })
);

// Update team
router.patch(
  '/:id',
  authenticate,
  requireTeamRole(['OWNER', 'ADMIN']),
  validateBody(updateTeamSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    const team = await prisma.team.update({
      where: { id },
      data: {
        name,
        description,
      },
    });

    res.json({
      success: true,
      data: team,
    });
  })
);

// Delete team
router.delete(
  '/:id',
  authenticate,
  requireTeamRole(['OWNER']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    await prisma.team.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Team deleted successfully',
    });
  })
);

// Get team members
router.get(
  '/:id/members',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if user is member
    const membership = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: id,
          userId: req.user!.id,
        },
      },
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        error: 'Team not found',
      });
    }

    const members = await prisma.teamMember.findMany({
      where: { teamId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    res.json({
      success: true,
      data: members.map(m => ({
        id: m.id,
        role: m.role,
        user: m.user,
        joinedAt: m.createdAt,
      })),
    });
  })
);

// Invite member
router.post(
  '/:id/members',
  authenticate,
  requireTeamRole(['OWNER', 'ADMIN']),
  validateBody(inviteMemberSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { email, role } = req.body;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Check if already member
    const existing = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: id,
          userId: user.id,
        },
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'User is already a member of this team',
      });
    }

    // Check team member limit
    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        _count: {
          select: { members: true },
        },
      },
    });

    if (team && team._count.members >= team.maxMembers) {
      return res.status(403).json({
        success: false,
        error: 'Team member limit reached',
      });
    }

    // Add member
    const member = await prisma.teamMember.create({
      data: {
        teamId: id,
        userId: user.id,
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: member,
    });
  })
);

// Remove member
router.delete(
  '/:id/members/:memberId',
  authenticate,
  requireTeamRole(['OWNER', 'ADMIN']),
  asyncHandler(async (req, res) => {
    const { id, memberId } = req.params;

    // Cannot remove owner
    const member = await prisma.teamMember.findUnique({
      where: { id: memberId },
    });

    if (member?.role === 'OWNER') {
      return res.status(403).json({
        success: false,
        error: 'Cannot remove team owner',
      });
    }

    await prisma.teamMember.delete({
      where: { id: memberId },
    });

    res.json({
      success: true,
      message: 'Member removed successfully',
    });
  })
);

// Get team usage stats
router.get(
  '/:id/stats',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if user is member
    const membership = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: id,
          userId: req.user!.id,
        },
      },
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        error: 'Team not found',
      });
    }

    // Get execution stats
    const executions = await prisma.execution.findMany({
      where: { teamId: id },
    });

    const totalExecutions = executions.length;
    const successfulExecutions = executions.filter(e => e.status === 'COMPLETED').length;
    const failedExecutions = executions.filter(e => e.status === 'FAILED').length;
    const successRate = totalExecutions > 0 
      ? Math.round((successfulExecutions / totalExecutions) * 100) 
      : 100;

    // Get issues stats
    const issues = await prisma.issue.findMany({
      where: {
        execution: {
          teamId: id,
        },
      },
    });

    const issuesBySeverity = {
      critical: issues.filter(i => i.severity === 'CRITICAL').length,
      high: issues.filter(i => i.severity === 'HIGH').length,
      medium: issues.filter(i => i.severity === 'MEDIUM').length,
      low: issues.filter(i => i.severity === 'LOW').length,
      info: issues.filter(i => i.severity === 'INFO').length,
    };

    res.json({
      success: true,
      data: {
        executions: {
          total: totalExecutions,
          successful: successfulExecutions,
          failed: failedExecutions,
          successRate,
        },
        issues: {
          total: issues.length,
          bySeverity: issuesBySeverity,
        },
      },
    });
  })
);

export default router;
