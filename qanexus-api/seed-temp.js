const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo user (OAuth user - no password)
  const user = await prisma.user.upsert({
    where: { email: 'demo@qanexus.io' },
    update: {},
    create: {
      email: 'demo@qanexus.io',
      name: 'Demo User',
      githubId: 'demo-github-id',
      githubUsername: 'demouser',
      emailVerified: new Date(),
    },
  });

  console.log('✅ Demo user created:', user.email);

  // Create a team
  const team = await prisma.team.upsert({
    where: { slug: 'demo-team' },
    update: {},
    create: {
      name: 'Demo Team',
      slug: 'demo-team',
      members: {
        create: {
          userId: user.id,
          role: 'OWNER',
        },
      },
    },
  });

  console.log('✅ Team created:', team.name);

  // Create agents
  const agents = [
    {
      name: 'CodeReview Pro',
      type: 'CODE_REVIEW',
      description: 'Análise estática e code review automatizado',
      config: { language: 'typescript', rules: ['best-practices', 'security'] },
      teamId: team.id,
      status: 'ACTIVE',
    },
    {
      name: 'SecurityGuard AI',
      type: 'SECURITY_SCAN',
      description: 'Scan de vulnerabilidades e compliance',
      config: { scanTypes: ['dependencies', 'code', 'secrets'] },
      teamId: team.id,
      status: 'ACTIVE',
    },
  ];

  for (const agentData of agents) {
    const agent = await prisma.agent.create({
      data: agentData,
    });
    console.log(`✅ Agent created: ${agent.name}`);
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
