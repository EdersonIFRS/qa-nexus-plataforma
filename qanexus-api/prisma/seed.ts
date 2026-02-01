import { PrismaClient, Plan, AgentType, AgentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123', 12);
  
  const user = await prisma.user.upsert({
    where: { email: 'demo@qanexus.io' },
    update: {},
    create: {
      email: 'demo@qanexus.io',
      name: 'Demo User',
      password: hashedPassword,
    },
  });

  console.log('✅ Created demo user:', user.email);

  // Create demo team
  const team = await prisma.team.upsert({
    where: { slug: 'demo-team' },
    update: {},
    create: {
      name: 'Demo Team',
      slug: 'demo-team',
      description: 'A demo team for testing QA Nexus',
      plan: Plan.PROFESSIONAL,
      maxAgents: 7,
      maxWorkflows: 20,
      maxExecutions: 10000,
      maxMembers: 10,
      members: {
        create: {
          userId: user.id,
          role: 'OWNER',
        },
      },
    },
  });

  console.log('✅ Created demo team:', team.name);

  // Create demo agents
  const agents = [
    {
      type: AgentType.CODE_REVIEW,
      name: 'CodeReview Pro',
      description: 'Analisa código em busca de bugs, code smells e violações de padrões',
      config: {
        rules: ['no-console', 'prefer-const', 'max-lines-per-function'],
        prComments: true,
      },
    },
    {
      type: AgentType.SECURITY_SCAN,
      name: 'SecurityGuard AI',
      description: 'Escaneia vulnerabilidades de segurança e dependências comprometidas',
      config: {
        scanners: ['sast', 'sca', 'secrets'],
      },
    },
    {
      type: AgentType.UNIT_TEST_GENERATOR,
      name: 'TestGenius',
      description: 'Gera automaticamente testes unitários com alta cobertura',
      config: {
        targetCoverage: 80,
        frameworks: ['jest', 'mocha', 'pytest'],
      },
    },
  ];

  for (const agentData of agents) {
    await prisma.agent.upsert({
      where: {
        id: `${team.id}-${agentData.type}`,
      },
      update: {},
      create: {
        id: `${team.id}-${agentData.type}`,
        teamId: team.id,
        ...agentData,
        status: AgentStatus.ACTIVE,
      },
    });
    console.log('✅ Created agent:', agentData.name);
  }

  // Create demo workflow
  const workflow = await prisma.workflow.upsert({
    where: {
      id: `${team.id}-pr-pipeline`,
    },
    update: {},
    create: {
      id: `${team.id}-pr-pipeline`,
      teamId: team.id,
      name: 'Pipeline de PR',
      description: 'Workflow executado em todo Pull Request',
      status: 'ACTIVE',
      triggers: [
        {
          type: 'GIT_EVENT',
          config: {
            event: 'pull_request',
            branches: ['main', 'develop'],
          },
        },
      ],
    },
  });

  console.log('✅ Created workflow:', workflow.name);

  // Create workflow stages
  const codeReviewAgent = await prisma.agent.findFirst({
    where: { teamId: team.id, type: AgentType.CODE_REVIEW },
  });

  if (codeReviewAgent) {
    await prisma.workflowStage.upsert({
      where: {
        id: `${workflow.id}-stage-1`,
      },
      update: {},
      create: {
        id: `${workflow.id}-stage-1`,
        workflowId: workflow.id,
        agentId: codeReviewAgent.id,
        name: 'Code Review',
        order: 1,
        onFailure: 'STOP',
      },
    });
    console.log('✅ Created workflow stage');
  }

  console.log('\n🎉 Database seeded successfully!');
  console.log('\nDemo credentials:');
  console.log('  Email: demo@qanexus.io');
  console.log('  Password: demo123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
