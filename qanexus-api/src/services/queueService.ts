import Queue from 'bull';
import { config } from '../config';
import { CodeReviewAgent } from '../agents/codeReviewAgent';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Job types
interface AgentJob {
  executionId: string;
  agentId: string;
  teamId: string;
  repositoryId?: string;
  commitHash?: string;
  branch?: string;
  prNumber?: number;
  metadata?: Record<string, any>;
}

interface WebhookJob {
  event: string;
  payload: any;
  signature: string;
}

export class QueueService {
  private agentQueue: Queue.Queue<AgentJob>;
  private webhookQueue: Queue.Queue<WebhookJob>;
  private codeReviewAgent: CodeReviewAgent;

  constructor() {
    // Initialize queues
    this.agentQueue = new Queue<AgentJob>('agent-executions', config.redisUrl, {
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    });

    this.webhookQueue = new Queue<WebhookJob>('webhook-processing', config.redisUrl, {
      defaultJobOptions: {
        attempts: 5,
        backoff: {
          type: 'fixed',
          delay: 10000,
        },
      },
    });

    // Initialize agents
    this.codeReviewAgent = new CodeReviewAgent();

    // Setup event handlers
    this.setupQueueEvents();
  }

  private setupQueueEvents() {
    // Agent queue events
    this.agentQueue.on('completed', (job, result) => {
      console.log(`✅ Job ${job.id} completed for execution ${job.data.executionId}`);
    });

    this.agentQueue.on('failed', (job, err) => {
      console.error(`❌ Job ${job.id} failed:`, err.message);
    });

    this.agentQueue.on('stalled', (job) => {
      console.warn(`⚠️ Job ${job.id} stalled`);
    });

    // Webhook queue events
    this.webhookQueue.on('completed', (job) => {
      console.log(`✅ Webhook ${job.data.event} processed`);
    });

    this.webhookQueue.on('failed', (job, err) => {
      console.error(`❌ Webhook processing failed:`, err.message);
    });
  }

  async initializeWorkers() {
    // Agent execution processor
    this.agentQueue.process(config.queueConcurrency, async (job) => {
      const { executionId, agentId } = job.data;
      
      console.log(`🚀 Processing execution ${executionId} for agent ${agentId}`);
      
      try {
        // Get agent details
        const agent = await prisma.agent.findUnique({
          where: { id: agentId },
        });

        if (!agent) {
          throw new Error(`Agent ${agentId} not found`);
        }

        // Update execution status
        await prisma.execution.update({
          where: { id: executionId },
          data: {
            status: 'RUNNING',
            startedAt: new Date(),
          },
        });

        // Execute based on agent type
        let result: any;
        
        switch (agent.type) {
          case 'CODE_REVIEW':
            result = await this.codeReviewAgent.execute({
              ...job.data,
              config: agent.config as any,
            });
            break;
          
          // TODO: Implement other agents
          case 'SECURITY_SCAN':
          case 'PERFORMANCE_TEST':
          case 'UNIT_TEST_GENERATOR':
            throw new Error(`Agent type ${agent.type} not yet implemented`);
          
          default:
            throw new Error(`Unknown agent type: ${agent.type}`);
        }

        // Update execution with results
        await prisma.execution.update({
          where: { id: executionId },
          data: {
            status: 'COMPLETED',
            completedAt: new Date(),
            score: result.score,
            summary: result.summary,
          },
        });

        // Create issues
        if (result.issues && result.issues.length > 0) {
          await prisma.issue.createMany({
            data: result.issues.map((issue: any) => ({
              executionId,
              severity: issue.severity,
              title: issue.title,
              description: issue.description,
              filePath: issue.filePath,
              lineNumber: issue.lineNumber,
              column: issue.column,
              code: issue.code,
              suggestion: issue.suggestion,
              autoFixable: issue.autoFixable,
            })),
          });
        }

        // Create logs
        if (result.logs && result.logs.length > 0) {
          await prisma.executionLog.createMany({
            data: result.logs.map((log: any) => ({
              executionId,
              level: log.level,
              message: log.message,
              metadata: log.metadata,
            })),
          });
        }

        // Update agent metrics
        await prisma.agent.update({
          where: { id: agentId },
          data: {
            totalExecutions: { increment: 1 },
          },
        });

        return result;
      } catch (error: any) {
        console.error(`Execution ${executionId} failed:`, error);
        
        // Update execution as failed
        await prisma.execution.update({
          where: { id: executionId },
          data: {
            status: 'FAILED',
            completedAt: new Date(),
            summary: error.message,
          },
        });

        // Create error log
        await prisma.executionLog.create({
          data: {
            executionId,
            level: 'ERROR',
            message: error.message,
            metadata: { stack: error.stack },
          },
        });

        throw error;
      }
    });

    // Webhook processor
    this.webhookQueue.process(async (job) => {
      const { event, payload } = job.data;
      
      console.log(`📬 Processing webhook: ${event}`);
      
      // Handle different webhook events
      switch (event) {
        case 'pull_request':
          await this.handlePullRequestWebhook(payload);
          break;
        case 'push':
          await this.handlePushWebhook(payload);
          break;
        default:
          console.log(`Unhandled webhook event: ${event}`);
      }
    });

    console.log('✅ Queue workers initialized');
  }

  private async handlePullRequestWebhook(payload: any) {
    const { action, pull_request, repository } = payload;
    
    // Only process on PR open, synchronize, or reopen
    if (!['opened', 'synchronize', 'reopened'].includes(action)) {
      return;
    }

    // Find the repository in our database
    const repo = await prisma.repository.findFirst({
      where: {
        externalId: repository.id.toString(),
        provider: 'GITHUB',
      },
      include: {
        team: true,
      },
    });

    if (!repo) {
      console.log(`Repository ${repository.full_name} not connected to QA Nexus`);
      return;
    }

    // Find active workflows for this team
    const workflows = await prisma.workflow.findMany({
      where: {
        teamId: repo.teamId,
        status: 'ACTIVE',
      },
      include: {
        stages: {
          include: {
            agent: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
      },
    });

    // Trigger executions for each workflow
    for (const workflow of workflows) {
      for (const stage of workflow.stages) {
        const execution = await prisma.execution.create({
          data: {
            teamId: repo.teamId,
            workflowId: workflow.id,
            agentId: stage.agentId,
            repositoryId: repo.id,
            commitHash: pull_request.head.sha,
            branch: pull_request.head.ref,
            prNumber: pull_request.number,
            author: pull_request.user.login,
            status: 'PENDING',
          },
        });

        // Add to queue
        await this.agentQueue.add({
          executionId: execution.id,
          agentId: stage.agentId,
          teamId: repo.teamId,
          repositoryId: repo.id,
          commitHash: pull_request.head.sha,
          branch: pull_request.head.ref,
          prNumber: pull_request.number,
        }, {
          priority: 1,
        });
      }
    }
  }

  private async handlePushWebhook(payload: any) {
    const { ref, repository, commits } = payload;
    
    // Only process main/master branch pushes
    if (!ref.includes('main') && !ref.includes('master')) {
      return;
    }

    const repo = await prisma.repository.findFirst({
      where: {
        externalId: repository.id.toString(),
        provider: 'GITHUB',
      },
      include: {
        team: true,
      },
    });

    if (!repo) {
      return;
    }

    // Find scheduled workflows
    const workflows = await prisma.workflow.findMany({
      where: {
        teamId: repo.teamId,
        status: 'ACTIVE',
        triggers: {
          path: ['$[*].type'],
          array_contains: 'GIT_EVENT',
        },
      },
    });

    // Trigger executions
    for (const workflow of workflows) {
      // Similar to PR handling
      console.log(`Triggering workflow ${workflow.id} for push event`);
    }
  }

  // Public methods for adding jobs
  async addAgentJob(data: AgentJob, options?: Queue.JobOptions) {
    return this.agentQueue.add(data, options);
  }

  async addWebhookJob(data: WebhookJob, options?: Queue.JobOptions) {
    return this.webhookQueue.add(data, options);
  }

  // Get queue stats
  async getStats() {
    const [agentCounts, webhookCounts] = await Promise.all([
      Promise.all([
        this.agentQueue.getWaitingCount(),
        this.agentQueue.getActiveCount(),
        this.agentQueue.getCompletedCount(),
        this.agentQueue.getFailedCount(),
      ]),
      Promise.all([
        this.webhookQueue.getWaitingCount(),
        this.webhookQueue.getActiveCount(),
      ]),
    ]);

    return {
      agent: {
        waiting: agentCounts[0],
        active: agentCounts[1],
        completed: agentCounts[2],
        failed: agentCounts[3],
      },
      webhook: {
        waiting: webhookCounts[0],
        active: webhookCounts[1],
      },
    };
  }

  async close() {
    await Promise.all([
      this.agentQueue.close(),
      this.webhookQueue.close(),
    ]);
  }
}
