// Tipos de Agentes de QA da Plataforma QA Nexus

export interface Agent {
  id: string;
  name: string;
  type: AgentType;
  description: string;
  icon: string;
  status: 'active' | 'idle' | 'busy' | 'error';
  capabilities: string[];
  metrics: AgentMetrics;
  lastRun?: string;
  config: AgentConfig;
}

export type AgentType = 
  | 'code-review'
  | 'security-scan'
  | 'performance-test'
  | 'accessibility-check'
  | 'unit-test-generator'
  | 'integration-test'
  | 'e2e-test'
  | 'documentation-check'
  | 'compliance-audit'
  | 'bug-predictor';

export interface AgentMetrics {
  totalExecutions: number;
  successRate: number;
  averageExecutionTime: number;
  issuesFound: number;
  issuesResolved: number;
  timeSaved: number; // em horas
}

export interface AgentConfig {
  autoRun: boolean;
  notifyOnFailure: boolean;
  threshold?: number;
  customRules?: string[];
  integrationPoints?: string[];
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  stages: WorkflowStage[];
  triggers: Trigger[];
  status: 'active' | 'paused' | 'draft';
  createdAt: string;
  updatedAt: string;
  executionCount: number;
  successRate: number;
}

export interface WorkflowStage {
  id: string;
  name: string;
  agentId: string;
  order: number;
  conditions: StageCondition[];
  onFailure: 'stop' | 'continue' | 'notify';
}

export interface StageCondition {
  type: 'threshold' | 'custom' | 'dependency';
  value: any;
  operator: 'gt' | 'lt' | 'eq' | 'contains';
}

export interface Trigger {
  type: 'webhook' | 'schedule' | 'manual' | 'git-event';
  config: Record<string, any>;
}

export interface Execution {
  id: string;
  workflowId: string;
  agentId: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt?: string;
  logs: ExecutionLog[];
  results: ExecutionResult;
  metadata: {
    commitHash?: string;
    branch?: string;
    author?: string;
    repository?: string;
  };
}

export interface ExecutionLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  details?: any;
}

export interface ExecutionResult {
  passed: boolean;
  score?: number;
  issues: Issue[];
  artifacts: Artifact[];
  summary: string;
}

export interface Issue {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  filePath?: string;
  lineNumber?: number;
  code?: string;
  suggestion?: string;
  autoFixable: boolean;
}

export interface Artifact {
  id: string;
  type: 'report' | 'screenshot' | 'video' | 'log' | 'code';
  name: string;
  url: string;
  size: number;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  members: TeamMember[];
  workflows: string[];
  usage: UsageStats;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'developer' | 'viewer';
  permissions: string[];
}

export interface UsageStats {
  totalExecutions: number;
  agentsUsed: number;
  workflowsRun: number;
  timeSaved: number;
  costEstimate: number;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  limits: {
    agents: number;
    workflows: number;
    executions: number;
    teamMembers: number;
    storage: number;
  };
  popular?: boolean;
}
