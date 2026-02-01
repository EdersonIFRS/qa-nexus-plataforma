import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Team schemas
export const createTeamSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  slug: z.string()
    .min(2, 'Slug must be at least 2 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().optional(),
});

export const updateTeamSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER']),
});

// Agent schemas
export const createAgentSchema = z.object({
  type: z.enum([
    'CODE_REVIEW',
    'SECURITY_SCAN',
    'PERFORMANCE_TEST',
    'ACCESSIBILITY_CHECK',
    'UNIT_TEST_GENERATOR',
    'INTEGRATION_TEST',
    'E2E_TEST',
    'DOCUMENTATION_CHECK',
    'COMPLIANCE_AUDIT',
    'BUG_PREDICTOR',
  ]),
  name: z.string().min(2, 'Agent name must be at least 2 characters'),
  description: z.string().optional(),
  config: z.record(z.any()).optional(),
});

export const updateAgentSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  status: z.enum(['ACTIVE', 'PAUSED', 'ERROR', 'MAINTENANCE']).optional(),
  config: z.record(z.any()).optional(),
});

// Workflow schemas
export const createWorkflowSchema = z.object({
  name: z.string().min(2, 'Workflow name must be at least 2 characters'),
  description: z.string().optional(),
  triggers: z.array(z.object({
    type: z.enum(['WEBHOOK', 'SCHEDULE', 'MANUAL', 'GIT_EVENT']),
    config: z.record(z.any()),
  })).optional(),
  stages: z.array(z.object({
    agentId: z.string(),
    name: z.string(),
    order: z.number().int().min(1),
    conditions: z.array(z.any()).optional(),
    onFailure: z.enum(['STOP', 'CONTINUE', 'NOTIFY']).optional(),
  })).min(1, 'Workflow must have at least one stage'),
});

export const updateWorkflowSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED']).optional(),
  triggers: z.array(z.any()).optional(),
  stages: z.array(z.any()).optional(),
});

// Repository schemas
export const connectRepositorySchema = z.object({
  teamId: z.string(),
  provider: z.enum(['GITHUB', 'GITLAB', 'BITBUCKET']),
  externalId: z.string(),
  name: z.string(),
  fullName: z.string(),
  description: z.string().optional(),
  private: z.boolean(),
  url: z.string().url(),
  cloneUrl: z.string().url(),
  defaultBranch: z.string().default('main'),
});

// Execution schemas
export const triggerExecutionSchema = z.object({
  workflowId: z.string().optional(),
  agentId: z.string(),
  repositoryId: z.string().optional(),
  branch: z.string().optional(),
  commitHash: z.string().optional(),
  prNumber: z.number().int().optional(),
});

// Query params schemas
export const paginationSchema = z.object({
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const executionFilterSchema = z.object({
  teamId: z.string(),
  page: z.string().transform(Number).default('1'),
  limit: z.string().transform(Number).default('20'),
  status: z.enum(['PENDING', 'QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED', 'TIMEOUT']).optional(),
  agentId: z.string().optional(),
  workflowId: z.string().optional(),
});
