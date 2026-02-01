import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/requestValidator';
import { createAgentSchema, updateAgentSchema } from '../utils/validationSchemas';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Get all agents for a team
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { teamId } = req.query;

    if (!teamId) {
      return res.status(400).json({
        success: false,
        error: 'teamId is required',
      });
    }

    // Check if user is member of the team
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

    const agents = await prisma.agent.findMany({
      where: { teamId: teamId as string },
      include: {
        _count: {
          select: {
            executions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      data: agents.map(agent => ({
        ...agent,
        executionCount: agent._count.executions,
      })),
    });
  })
);

// Get agent by ID
router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const agent = await prisma.agent.findUnique({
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
        _count: {
          select: {
            executions: true,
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

    // Check if user is member of the team
    if (agent.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    // Get recent executions
    const recentExecutions = await prisma.execution.findMany({
      where: { agentId: id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        repository: {
          select: {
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
    });

    res.json({
      success: true,
      data: {
        ...agent,
        executionCount: agent._count.executions,
        recentExecutions: recentExecutions.map(exec => ({
          id: exec.id,
          status: exec.status,
          score: exec.score,
          branch: exec.branch,
          commitHash: exec.commitHash,
          repository: exec.repository,
          issuesCount: exec._count.issues,
          startedAt: exec.startedAt,
          completedAt: exec.completedAt,
          createdAt: exec.createdAt,
        })),
      },
    });
  })
);

// Create agent
router.post(
  '/',
  authenticate,
  validateBody(createAgentSchema),
  asyncHandler(async (req, res) => {
    const { teamId, type, name, description, config } = req.body;

    // Check if user has permission
    const membership = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId: req.user!.id,
        },
      },
    });

    if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
    }

    // Check agent limit
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        _count: {
          select: { agents: true },
        },
      },
    });

    if (team && team._count.agents >= team.maxAgents) {
      return res.status(403).json({
        success: false,
        error: 'Agent limit reached for this team',
      });
    }

    const agent = await prisma.agent.create({
      data: {
        teamId,
        type,
        name,
        description,
        config: config || {},
      },
    });

    res.status(201).json({
      success: true,
      data: agent,
    });
  })
);

// Update agent
router.patch(
  '/:id',
  authenticate,
  validateBody(updateAgentSchema),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, status, config } = req.body;

    // Get agent and check permissions
    const agent = await prisma.agent.findUnique({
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

    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found',
      });
    }

    if (agent.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    const updated = await prisma.agent.update({
      where: { id },
      data: {
        name,
        description,
        status,
        config: config ? { ...agent.config, ...config } : undefined,
      },
    });

    res.json({
      success: true,
      data: updated,
    });
  })
);

// Delete agent
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Get agent and check permissions
    const agent = await prisma.agent.findUnique({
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

    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found',
      });
    }

    if (agent.team.members.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Not a member of this team',
      });
    }

    await prisma.agent.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Agent deleted successfully',
    });
  })
);

// Get agent types (available agent types)
router.get(
  '/types/list',
  authenticate,
  asyncHandler(async (req, res) => {
    const types = [
      {
        type: 'CODE_REVIEW',
        name: 'CodeReview Pro',
        description: 'Analisa código em busca de bugs, code smells e violações de padrões',
        icon: 'Code2',
        capabilities: ['Análise estática', 'Detecção de bugs', 'Code smells', 'Padrões de código'],
      },
      {
        type: 'SECURITY_SCAN',
        name: 'SecurityGuard AI',
        description: 'Escaneia vulnerabilidades de segurança e dependências comprometidas',
        icon: 'Shield',
        capabilities: ['SAST', 'SCA', 'Secret detection', 'OWASP Top 10'],
      },
      {
        type: 'PERFORMANCE_TEST',
        name: 'PerformanceMaster',
        description: 'Executa testes de carga, stress e performance',
        icon: 'Zap',
        capabilities: ['Load testing', 'Stress testing', 'Benchmarking', 'Profiling'],
      },
      {
        type: 'ACCESSIBILITY_CHECK',
        name: 'A11yChecker',
        description: 'Verifica conformidade com WCAG e acessibilidade',
        icon: 'Eye',
        capabilities: ['WCAG 2.1', 'Screen reader', 'Color contrast', 'Keyboard navigation'],
      },
      {
        type: 'UNIT_TEST_GENERATOR',
        name: 'TestGenius',
        description: 'Gera automaticamente testes unitários com alta cobertura',
        icon: 'FileCode',
        capabilities: ['Geração de testes', 'Cobertura de código', 'Mocking', 'Edge cases'],
      },
      {
        type: 'INTEGRATION_TEST',
        name: 'IntegrationFlow',
        description: 'Testa integrações entre serviços, APIs e bancos de dados',
        icon: 'Network',
        capabilities: ['API testing', 'Database testing', 'Service integration'],
      },
      {
        type: 'E2E_TEST',
        name: 'E2E Navigator',
        description: 'Executa testes end-to-end simulando jornadas do usuário',
        icon: 'Route',
        capabilities: ['User journeys', 'Cross-browser', 'Visual regression'],
      },
      {
        type: 'DOCUMENTATION_CHECK',
        name: 'DocValidator',
        description: 'Garante que documentação está atualizada e consistente',
        icon: 'FileText',
        capabilities: ['Doc coverage', 'API docs', 'README check', 'Changelog'],
      },
      {
        type: 'COMPLIANCE_AUDIT',
        name: 'ComplianceGuard',
        description: 'Audita conformidade com LGPD, GDPR, SOX e outras regulamentações',
        icon: 'Scale',
        capabilities: ['LGPD', 'GDPR', 'SOX', 'ISO 27001'],
      },
      {
        type: 'BUG_PREDICTOR',
        name: 'BugPredictor AI',
        description: 'Usa ML para prever áreas do código com maior probabilidade de bugs',
        icon: 'Brain',
        capabilities: ['ML prediction', 'Risk analysis', 'Hotspot detection'],
      },
    ];

    res.json({
      success: true,
      data: types,
    });
  })
);

export default router;
