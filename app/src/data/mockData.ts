import type { Agent, Workflow, Execution, PricingPlan, Team } from '@/types/agents';

export const mockAgents: Agent[] = [
  {
    id: 'agent-001',
    name: 'CodeReview Pro',
    type: 'code-review',
    description: 'Analisa código em busca de bugs, code smells, vulnerabilidades e violações de padrões.',
    icon: 'Code2',
    status: 'active',
    capabilities: ['Análise estática', 'Detecção de bugs', 'Code smells', 'Padrões de código', 'Sugestões de refatoração'],
    metrics: {
      totalExecutions: 15420,
      successRate: 98.5,
      averageExecutionTime: 45,
      issuesFound: 8750,
      issuesResolved: 7200,
      timeSaved: 3200
    },
    lastRun: '2026-01-29T14:30:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: true,
      threshold: 80,
      customRules: ['no-console', 'prefer-const', 'max-lines-per-function'],
      integrationPoints: ['GitHub', 'GitLab', 'Bitbucket', 'Azure DevOps']
    }
  },
  {
    id: 'agent-002',
    name: 'SecurityGuard AI',
    type: 'security-scan',
    description: 'Escaneia vulnerabilidades de segurança, dependências comprometidas e dados sensíveis.',
    icon: 'Shield',
    status: 'active',
    capabilities: ['SAST', 'SCA', 'Secret detection', 'Compliance check', 'OWASP Top 10'],
    metrics: {
      totalExecutions: 12350,
      successRate: 99.2,
      averageExecutionTime: 120,
      issuesFound: 420,
      issuesResolved: 380,
      timeSaved: 1500
    },
    lastRun: '2026-01-29T13:15:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: true,
      integrationPoints: ['Snyk', 'SonarQube', 'GitHub Advanced Security']
    }
  },
  {
    id: 'agent-003',
    name: 'PerformanceMaster',
    type: 'performance-test',
    description: 'Executa testes de carga, stress e performance para garantir escalabilidade.',
    icon: 'Zap',
    status: 'idle',
    capabilities: ['Load testing', 'Stress testing', 'Benchmarking', 'Memory profiling', 'CPU profiling'],
    metrics: {
      totalExecutions: 8750,
      successRate: 96.8,
      averageExecutionTime: 300,
      issuesFound: 650,
      issuesResolved: 580,
      timeSaved: 2100
    },
    lastRun: '2026-01-28T22:00:00Z',
    config: {
      autoRun: false,
      notifyOnFailure: true,
      threshold: 95,
      integrationPoints: ['k6', 'JMeter', 'Gatling', 'Grafana']
    }
  },
  {
    id: 'agent-004',
    name: 'A11yChecker',
    type: 'accessibility-check',
    description: 'Verifica conformidade com WCAG e acessibilidade para todos os usuários.',
    icon: 'Eye',
    status: 'active',
    capabilities: ['WCAG 2.1', 'Screen reader', 'Color contrast', 'Keyboard navigation', 'ARIA labels'],
    metrics: {
      totalExecutions: 9870,
      successRate: 97.5,
      averageExecutionTime: 60,
      issuesFound: 3200,
      issuesResolved: 2800,
      timeSaved: 1800
    },
    lastRun: '2026-01-29T11:45:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: false,
      integrationPoints: ['axe', 'Pa11y', 'Lighthouse']
    }
  },
  {
    id: 'agent-005',
    name: 'TestGenius',
    type: 'unit-test-generator',
    description: 'Gera automaticamente testes unitários com alta cobertura de código.',
    icon: 'FileCode',
    status: 'busy',
    capabilities: ['Geração de testes', 'Cobertura de código', 'Mocking', 'Assertions', 'Edge cases'],
    metrics: {
      totalExecutions: 11200,
      successRate: 94.3,
      averageExecutionTime: 90,
      issuesFound: 0,
      issuesResolved: 0,
      timeSaved: 4500
    },
    lastRun: '2026-01-29T14:25:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: false,
      threshold: 80,
      integrationPoints: ['Jest', 'Mocha', 'PyTest', 'JUnit']
    }
  },
  {
    id: 'agent-006',
    name: 'IntegrationFlow',
    type: 'integration-test',
    description: 'Testa integrações entre serviços, APIs e bancos de dados.',
    icon: 'Network',
    status: 'active',
    capabilities: ['API testing', 'Database testing', 'Service integration', 'Contract testing', 'Message queues'],
    metrics: {
      totalExecutions: 7650,
      successRate: 95.5,
      averageExecutionTime: 180,
      issuesFound: 890,
      issuesResolved: 760,
      timeSaved: 2300
    },
    lastRun: '2026-01-29T10:30:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: true,
      integrationPoints: ['Postman', 'REST Assured', 'Pact', 'Cypress']
    }
  },
  {
    id: 'agent-007',
    name: 'E2E Navigator',
    type: 'e2e-test',
    description: 'Executa testes end-to-end simulando jornadas reais do usuário.',
    icon: 'Route',
    status: 'idle',
    capabilities: ['User journeys', 'Cross-browser', 'Visual regression', 'Mobile testing', 'Screenshot comparison'],
    metrics: {
      totalExecutions: 5430,
      successRate: 92.1,
      averageExecutionTime: 420,
      issuesFound: 780,
      issuesResolved: 650,
      timeSaved: 2800
    },
    lastRun: '2026-01-28T18:00:00Z',
    config: {
      autoRun: false,
      notifyOnFailure: true,
      integrationPoints: ['Cypress', 'Playwright', 'Selenium', 'TestCafe']
    }
  },
  {
    id: 'agent-008',
    name: 'DocValidator',
    type: 'documentation-check',
    description: 'Garante que documentação está atualizada e consistente com o código.',
    icon: 'FileText',
    status: 'active',
    capabilities: ['Doc coverage', 'API docs', 'README check', 'Changelog', 'Code comments'],
    metrics: {
      totalExecutions: 6780,
      successRate: 98.0,
      averageExecutionTime: 30,
      issuesFound: 1200,
      issuesResolved: 1100,
      timeSaved: 900
    },
    lastRun: '2026-01-29T09:00:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: false,
      integrationPoints: ['Swagger', 'ReadMe', 'GitBook', 'Confluence']
    }
  },
  {
    id: 'agent-009',
    name: 'ComplianceGuard',
    type: 'compliance-audit',
    description: 'Audita conformidade com LGPD, GDPR, SOX e outras regulamentações.',
    icon: 'Scale',
    status: 'idle',
    capabilities: ['LGPD', 'GDPR', 'SOX', 'ISO 27001', 'HIPAA'],
    metrics: {
      totalExecutions: 2340,
      successRate: 99.5,
      averageExecutionTime: 240,
      issuesFound: 180,
      issuesResolved: 165,
      timeSaved: 1200
    },
    lastRun: '2026-01-27T08:00:00Z',
    config: {
      autoRun: false,
      notifyOnFailure: true,
      integrationPoints: ['Vanta', 'Drata', 'OneTrust']
    }
  },
  {
    id: 'agent-010',
    name: 'BugPredictor AI',
    type: 'bug-predictor',
    description: 'Usa ML para prever áreas do código com maior probabilidade de bugs.',
    icon: 'Brain',
    status: 'active',
    capabilities: ['ML prediction', 'Risk analysis', 'Hotspot detection', 'Code churn', 'Complexity analysis'],
    metrics: {
      totalExecutions: 4560,
      successRate: 88.5,
      averageExecutionTime: 150,
      issuesFound: 320,
      issuesResolved: 280,
      timeSaved: 1600
    },
    lastRun: '2026-01-29T12:00:00Z',
    config: {
      autoRun: true,
      notifyOnFailure: false,
      threshold: 70,
      integrationPoints: ['Git history', 'Jira', 'Linear']
    }
  }
];

export const mockWorkflows: Workflow[] = [
  {
    id: 'wf-001',
    name: 'Pipeline de PR Completo',
    description: 'Workflow completo executado em todo Pull Request',
    stages: [
      { id: 'stage-1', name: 'Code Review', agentId: 'agent-001', order: 1, conditions: [], onFailure: 'stop' },
      { id: 'stage-2', name: 'Security Scan', agentId: 'agent-002', order: 2, conditions: [], onFailure: 'stop' },
      { id: 'stage-3', name: 'Unit Tests', agentId: 'agent-005', order: 3, conditions: [], onFailure: 'stop' },
      { id: 'stage-4', name: 'Integration Tests', agentId: 'agent-006', order: 4, conditions: [{ type: 'threshold', value: 80, operator: 'gt' }], onFailure: 'notify' },
      { id: 'stage-5', name: 'Accessibility', agentId: 'agent-004', order: 5, conditions: [], onFailure: 'notify' }
    ],
    triggers: [
      { type: 'git-event', config: { event: 'pull_request', branches: ['main', 'develop'] } }
    ],
    status: 'active',
    createdAt: '2025-06-15T10:00:00Z',
    updatedAt: '2026-01-20T15:30:00Z',
    executionCount: 3450,
    successRate: 94.5
  },
  {
    id: 'wf-002',
    name: 'Deploy para Produção',
    description: 'Validações obrigatórias antes de deploy em produção',
    stages: [
      { id: 'stage-1', name: 'Performance Test', agentId: 'agent-003', order: 1, conditions: [], onFailure: 'stop' },
      { id: 'stage-2', name: 'E2E Tests', agentId: 'agent-007', order: 2, conditions: [], onFailure: 'stop' },
      { id: 'stage-3', name: 'Compliance Check', agentId: 'agent-009', order: 3, conditions: [], onFailure: 'stop' },
      { id: 'stage-4', name: 'Documentation', agentId: 'agent-008', order: 4, conditions: [], onFailure: 'notify' }
    ],
    triggers: [
      { type: 'manual', config: {} },
      { type: 'schedule', config: { cron: '0 2 * * 1' } }
    ],
    status: 'active',
    createdAt: '2025-07-01T09:00:00Z',
    updatedAt: '2026-01-15T11:00:00Z',
    executionCount: 520,
    successRate: 97.8
  },
  {
    id: 'wf-003',
    name: 'Análise Diária de Qualidade',
    description: 'Monitoramento contínuo da qualidade do código',
    stages: [
      { id: 'stage-1', name: 'Bug Prediction', agentId: 'agent-010', order: 1, conditions: [], onFailure: 'continue' },
      { id: 'stage-2', name: 'Security Scan', agentId: 'agent-002', order: 2, conditions: [], onFailure: 'notify' },
      { id: 'stage-3', name: 'Code Review', agentId: 'agent-001', order: 3, conditions: [], onFailure: 'notify' }
    ],
    triggers: [
      { type: 'schedule', config: { cron: '0 6 * * *' } }
    ],
    status: 'active',
    createdAt: '2025-08-10T14:00:00Z',
    updatedAt: '2026-01-25T10:00:00Z',
    executionCount: 1820,
    successRate: 96.2
  },
  {
    id: 'wf-004',
    name: 'Onboarding de Novo Serviço',
    description: 'Configuração completa de QA para novos microsserviços',
    stages: [
      { id: 'stage-1', name: 'Generate Tests', agentId: 'agent-005', order: 1, conditions: [], onFailure: 'stop' },
      { id: 'stage-2', name: 'Security Baseline', agentId: 'agent-002', order: 2, conditions: [], onFailure: 'stop' },
      { id: 'stage-3', name: 'Documentation', agentId: 'agent-008', order: 3, conditions: [], onFailure: 'notify' },
      { id: 'stage-4', name: 'Integration Setup', agentId: 'agent-006', order: 4, conditions: [], onFailure: 'notify' }
    ],
    triggers: [
      { type: 'manual', config: {} }
    ],
    status: 'draft',
    createdAt: '2026-01-10T16:00:00Z',
    updatedAt: '2026-01-10T16:00:00Z',
    executionCount: 0,
    successRate: 0
  }
];

export const mockExecutions: Execution[] = [
  {
    id: 'exec-001',
    workflowId: 'wf-001',
    agentId: 'agent-001',
    status: 'completed',
    startedAt: '2026-01-29T14:30:00Z',
    completedAt: '2026-01-29T14:30:45Z',
    logs: [
      { timestamp: '2026-01-29T14:30:00Z', level: 'info', message: 'Iniciando análise de código' },
      { timestamp: '2026-01-29T14:30:15Z', level: 'info', message: 'Analisando 47 arquivos' },
      { timestamp: '2026-01-29T14:30:30Z', level: 'warn', message: '3 code smells detectados' },
      { timestamp: '2026-01-29T14:30:45Z', level: 'info', message: 'Análise concluída com sucesso' }
    ],
    results: {
      passed: true,
      score: 87,
      issues: [
        {
          id: 'issue-001',
          severity: 'medium',
          title: 'Função muito longa',
          description: 'A função processData tem 85 linhas, excedendo o limite de 50',
          filePath: 'src/services/dataProcessor.ts',
          lineNumber: 42,
          code: 'function processData(data: any) {',
          suggestion: 'Dividir em funções menores com responsabilidade única',
          autoFixable: false
        }
      ],
      artifacts: [
        { id: 'art-001', type: 'report', name: 'code-review-report.html', url: '#', size: 245000, createdAt: '2026-01-29T14:30:45Z' }
      ],
      summary: 'Código analisado: 47 arquivos, 3 issues encontradas, score: 87/100'
    },
    metadata: {
      commitHash: 'abc1234',
      branch: 'feature/new-payment',
      author: 'joao.silva',
      repository: 'acme/payments-service'
    }
  },
  {
    id: 'exec-002',
    workflowId: 'wf-001',
    agentId: 'agent-002',
    status: 'completed',
    startedAt: '2026-01-29T14:31:00Z',
    completedAt: '2026-01-29T14:33:00Z',
    logs: [
      { timestamp: '2026-01-29T14:31:00Z', level: 'info', message: 'Iniciando scan de segurança' },
      { timestamp: '2026-01-29T14:32:00Z', level: 'info', message: 'Verificando dependências' },
      { timestamp: '2026-01-29T14:33:00Z', level: 'info', message: 'Scan concluído' }
    ],
    results: {
      passed: true,
      score: 95,
      issues: [],
      artifacts: [
        { id: 'art-002', type: 'report', name: 'security-scan.sarif', url: '#', size: 120000, createdAt: '2026-01-29T14:33:00Z' }
      ],
      summary: 'Nenhuma vulnerabilidade crítica encontrada'
    },
    metadata: {
      commitHash: 'abc1234',
      branch: 'feature/new-payment',
      author: 'joao.silva',
      repository: 'acme/payments-service'
    }
  },
  {
    id: 'exec-003',
    workflowId: 'wf-002',
    agentId: 'agent-003',
    status: 'running',
    startedAt: '2026-01-29T14:35:00Z',
    logs: [
      { timestamp: '2026-01-29T14:35:00Z', level: 'info', message: 'Iniciando testes de performance' },
      { timestamp: '2026-01-29T14:36:00Z', level: 'info', message: 'Simulando 1000 usuários concorrentes' },
      { timestamp: '2026-01-29T14:37:00Z', level: 'info', message: 'Teste em andamento...' }
    ],
    results: {
      passed: false,
      issues: [],
      artifacts: [],
      summary: 'Teste em execução'
    },
    metadata: {
      commitHash: 'def5678',
      branch: 'main',
      author: 'maria.santos',
      repository: 'acme/api-gateway'
    }
  }
];

export const mockPricingPlans: PricingPlan[] = [
  {
    id: 'plan-starter',
    name: 'Starter',
    description: 'Para pequenas equipes começando com QA automatizado',
    price: 49,
    currency: 'USD',
    billingCycle: 'monthly',
    features: [
      '3 agentes de QA',
      '5 workflows',
      '1.000 execuções/mês',
      '3 membros de equipe',
      'Integrações básicas',
      'Relatórios padrão',
      'Suporte por email'
    ],
    limits: {
      agents: 3,
      workflows: 5,
      executions: 1000,
      teamMembers: 3,
      storage: 10
    }
  },
  {
    id: 'plan-professional',
    name: 'Professional',
    description: 'Para equipes em crescimento que precisam de mais poder',
    price: 149,
    currency: 'USD',
    billingCycle: 'monthly',
    features: [
      '7 agentes de QA',
      '20 workflows',
      '10.000 execuções/mês',
      '10 membros de equipe',
      'Todas as integrações',
      'Relatórios avançados',
      'Suporte prioritário',
      'Workflows personalizados',
      'API access'
    ],
    limits: {
      agents: 7,
      workflows: 20,
      executions: 10000,
      teamMembers: 10,
      storage: 100
    },
    popular: true
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise',
    description: 'Para organizações que precisam de escala e controle total',
    price: 499,
    currency: 'USD',
    billingCycle: 'monthly',
    features: [
      'Todos os 10+ agentes',
      'Workflows ilimitados',
      '100.000 execuções/mês',
      'Membros ilimitados',
      'Integrações enterprise',
      'Relatórios customizados',
      'Suporte 24/7 dedicado',
      'SLA garantido',
      'On-premise option',
      'SSO & Audit logs'
    ],
    limits: {
      agents: -1,
      workflows: -1,
      executions: 100000,
      teamMembers: -1,
      storage: 1000
    }
  }
];

export const mockTeam: Team = {
  id: 'team-001',
  name: 'Equipe de Plataforma',
  members: [
    { id: 'user-001', name: 'Ana Costa', email: 'ana.costa@acme.com', role: 'admin', permissions: ['all'] },
    { id: 'user-002', name: 'Bruno Lima', email: 'bruno.lima@acme.com', role: 'manager', permissions: ['workflows', 'agents', 'reports'] },
    { id: 'user-003', name: 'Carla Mendes', email: 'carla.mendes@acme.com', role: 'developer', permissions: ['workflows', 'executions'] },
    { id: 'user-004', name: 'Diego Souza', email: 'diego.souza@acme.com', role: 'developer', permissions: ['workflows', 'executions'] },
    { id: 'user-005', name: 'Elisa Torres', email: 'elisa.torres@acme.com', role: 'viewer', permissions: ['reports'] }
  ],
  workflows: ['wf-001', 'wf-002', 'wf-003'],
  usage: {
    totalExecutions: 8750,
    agentsUsed: 8,
    workflowsRun: 3,
    timeSaved: 18400,
    costEstimate: 8950
  }
};

export const platformStats = {
  totalAgents: 10,
  activeAgents: 7,
  totalWorkflows: 4,
  activeWorkflows: 3,
  totalExecutions: 85420,
  successRate: 96.5,
  timeSaved: 28400, // horas
  issuesFound: 24390,
  issuesResolved: 20935,
  averageExecutionTime: 145,
  topIntegrations: ['GitHub', 'GitLab', 'Jira', 'Slack', 'Discord'],
  monthlyGrowth: 23.5
};
