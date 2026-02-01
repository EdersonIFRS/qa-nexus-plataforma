import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import { requestValidator } from './middleware/requestValidator';

// Routes
import authRoutes from './routes/auth';
import userRoutes from './routes/auth';
import teamRoutes from './routes/teams';
import agentRoutes from './routes/agents';
import workflowRoutes from './routes/workflows';
import executionRoutes from './routes/executions';
import repositoryRoutes from './routes/repositories';
import webhookRoutes from './routes/webhooks';
import billingRoutes from './routes/billing';
import integrationRoutes from './routes/integrations';

// Services
import { QueueService } from './services/queueService';
import { GitHubService } from './services/githubService';

const app = express();

// Initialize services
const queueService = new QueueService();
const githubService = new GitHubService();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

// Logging
app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: config.nodeEnv,
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/integrations', integrationRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Start server
const startServer = async () => {
  try {
    // Initialize queue workers
    await queueService.initializeWorkers();
    console.log('✅ Queue workers initialized');

    // Start server
    app.listen(config.port, () => {
      console.log(`
🚀 QA Nexus API Server
   Environment: ${config.nodeEnv}
   Port: ${config.port}
   Frontend: ${config.frontendUrl}
   
   Ready to accept connections!
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await queueService.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await queueService.close();
  process.exit(0);
});

export default app;
