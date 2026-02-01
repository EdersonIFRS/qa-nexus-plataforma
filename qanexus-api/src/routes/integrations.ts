import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Get all integrations for current user
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const integrations = await prisma.integration.findMany({
      where: { userId: req.user!.id },
      select: {
        id: true,
        provider: true,
        name: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: integrations,
    });
  })
);

// Get integration by provider
router.get(
  '/:provider',
  authenticate,
  asyncHandler(async (req, res) => {
    const { provider } = req.params;

    const integration = await prisma.integration.findFirst({
      where: {
        userId: req.user!.id,
        provider,
      },
      select: {
        id: true,
        provider: true,
        name: true,
        config: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
      },
    });

    res.json({
      success: true,
      data: integration,
    });
  })
);

// Create or update integration
router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { provider, name, apiKey, config } = req.body;

    if (!provider || !apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Provider and API key are required',
      });
    }

    // Validate API key format based on provider
    const validation = validateApiKey(provider, apiKey);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error,
      });
    }

    // Encrypt API key (simple base64 for now - use proper encryption in production)
    const encryptedKey = Buffer.from(apiKey).toString('base64');

    // Upsert integration
    const integration = await prisma.integration.upsert({
      where: {
        userId_provider: {
          userId: req.user!.id,
          provider,
        },
      },
      update: {
        name: name || provider,
        apiKey: encryptedKey,
        config: config || {},
        isActive: true,
      },
      create: {
        userId: req.user!.id,
        provider,
        name: name || provider,
        apiKey: encryptedKey,
        config: config || {},
        isActive: true,
      },
    });

    res.json({
      success: true,
      data: {
        id: integration.id,
        provider: integration.provider,
        name: integration.name,
        isActive: integration.isActive,
        createdAt: integration.createdAt,
      },
      message: 'Integration saved successfully',
    });
  })
);

// Update integration by provider (for Settings page)
router.put(
  '/:provider',
  authenticate,
  asyncHandler(async (req, res) => {
    const { provider } = req.params;
    const { key, config } = req.body;

    if (!key) {
      return res.status(400).json({
        success: false,
        error: 'API key is required',
      });
    }

    // Validate API key format based on provider
    const validation = validateApiKey(provider, key);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error,
      });
    }

    // Encrypt API key (simple base64 for now - use proper encryption in production)
    const encryptedKey = Buffer.from(key).toString('base64');

    // Upsert integration
    const integration = await prisma.integration.upsert({
      where: {
        userId_provider: {
          userId: req.user!.id,
          provider,
        },
      },
      update: {
        apiKey: encryptedKey,
        config: config || {},
        isActive: true,
      },
      create: {
        userId: req.user!.id,
        provider,
        name: provider.charAt(0).toUpperCase() + provider.slice(1),
        apiKey: encryptedKey,
        config: config || {},
        isActive: true,
      },
    });

    res.json({
      success: true,
      data: {
        id: integration.id,
        provider: integration.provider,
        name: integration.name,
        isActive: integration.isActive,
        createdAt: integration.createdAt,
      },
      message: 'Integration saved successfully',
    });
  })
);

// Delete integration
router.delete(
  '/:provider',
  authenticate,
  asyncHandler(async (req, res) => {
    const { provider } = req.params;

    await prisma.integration.deleteMany({
      where: {
        userId: req.user!.id,
        provider,
      },
    });

    res.json({
      success: true,
      message: 'Integration removed successfully',
    });
  })
);

// Test integration
router.post(
  '/:provider/test',
  authenticate,
  asyncHandler(async (req, res) => {
    const { provider } = req.params;

    const integration = await prisma.integration.findFirst({
      where: {
        userId: req.user!.id,
        provider,
      },
    });

    if (!integration) {
      return res.status(404).json({
        success: false,
        error: 'Integration not found',
      });
    }

    // Decrypt API key
    const apiKey = Buffer.from(integration.apiKey, 'base64').toString();

    // Test the integration
    const testResult = await testIntegration(provider, apiKey);

    // Update last used
    await prisma.integration.update({
      where: { id: integration.id },
      data: { lastUsedAt: new Date() },
    });

    res.json({
      success: testResult.success,
      data: testResult,
    });
  })
);

// Get available integrations list
router.get(
  '/list/available',
  authenticate,
  asyncHandler(async (req, res) => {
    const availableIntegrations = [
      {
        provider: 'github',
        name: 'GitHub',
        description: 'Connect your GitHub account to analyze repositories and comment on pull requests',
        icon: 'Github',
        category: 'Version Control',
        requiredScopes: ['repo', 'read:user'],
        setupUrl: 'https://github.com/settings/tokens',
        docsUrl: 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token',
      },
      {
        provider: 'gitlab',
        name: 'GitLab',
        description: 'Connect your GitLab account for merge request analysis',
        icon: 'Gitlab',
        category: 'Version Control',
        requiredScopes: ['api', 'read_user'],
        setupUrl: 'https://gitlab.com/-/profile/personal_access_tokens',
        docsUrl: 'https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html',
      },
      {
        provider: 'openai',
        name: 'OpenAI',
        description: 'Add your OpenAI API key to enable AI-powered code analysis and suggestions',
        icon: 'Brain',
        category: 'AI Services',
        requiredScopes: [],
        setupUrl: 'https://platform.openai.com/api-keys',
        docsUrl: 'https://platform.openai.com/docs/api-reference',
      },
      {
        provider: 'anthropic',
        name: 'Anthropic Claude',
        description: 'Use Claude for advanced code review and analysis',
        icon: 'Bot',
        category: 'AI Services',
        requiredScopes: [],
        setupUrl: 'https://console.anthropic.com/settings/keys',
        docsUrl: 'https://docs.anthropic.com/',
      },
      {
        provider: 'slack',
        name: 'Slack',
        description: 'Get notifications and alerts in your Slack workspace',
        icon: 'Slack',
        category: 'Communication',
        requiredScopes: ['chat:write', 'channels:read'],
        setupUrl: 'https://api.slack.com/apps',
        docsUrl: 'https://api.slack.com/authentication/token-types',
      },
      {
        provider: 'discord',
        name: 'Discord',
        description: 'Receive notifications in your Discord server',
        icon: 'MessageSquare',
        category: 'Communication',
        requiredScopes: [],
        setupUrl: 'https://discord.com/developers/applications',
        docsUrl: 'https://discord.com/developers/docs/intro',
      },
      {
        provider: 'jira',
        name: 'Jira',
        description: 'Create tickets automatically when issues are found',
        icon: 'Layout',
        category: 'Project Management',
        requiredScopes: ['read:jira-work', 'write:jira-work'],
        setupUrl: 'https://id.atlassian.com/manage-profile/security/api-tokens',
        docsUrl: 'https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/',
      },
      {
        provider: 'stripe',
        name: 'Stripe',
        description: 'For team billing and subscription management',
        icon: 'CreditCard',
        category: 'Billing',
        requiredScopes: [],
        setupUrl: 'https://dashboard.stripe.com/apikeys',
        docsUrl: 'https://stripe.com/docs/keys',
      },
      {
        provider: 'snyk',
        name: 'Snyk',
        description: 'Enhanced security scanning for vulnerabilities',
        icon: 'Shield',
        category: 'Security',
        requiredScopes: [],
        setupUrl: 'https://app.snyk.io/account',
        docsUrl: 'https://docs.snyk.io/snyk-api-info/authentication-for-api',
      },
      {
        provider: 'sonarqube',
        name: 'SonarQube',
        description: 'Advanced code quality analysis',
        icon: 'Code2',
        category: 'Code Quality',
        requiredScopes: [],
        setupUrl: 'https://docs.sonarqube.org/latest/user-guide/user-token/',
        docsUrl: 'https://docs.sonarqube.org/latest/extend/web-api/',
      },
    ];

    // Get user's active integrations
    const userIntegrations = await prisma.integration.findMany({
      where: { userId: req.user!.id },
      select: { provider: true, isActive: true },
    });

    const connectedProviders = new Set(
      userIntegrations.filter(i => i.isActive).map(i => i.provider)
    );

    res.json({
      success: true,
      data: availableIntegrations.map(int => ({
        ...int,
        isConnected: connectedProviders.has(int.provider),
      })),
    });
  })
);

// Helper functions
function validateApiKey(provider: string, apiKey: string): { valid: boolean; error?: string } {
  switch (provider) {
    case 'github':
      // GitHub tokens start with 'ghp_' (personal) or 'github_pat_' (fine-grained)
      if (!apiKey.startsWith('ghp_') && !apiKey.startsWith('github_pat_')) {
        return {
          valid: false,
          error: 'Invalid GitHub token format. Should start with "ghp_" or "github_pat_"',
        };
      }
      break;

    case 'openai':
      // OpenAI keys start with 'sk-'
      if (!apiKey.startsWith('sk-')) {
        return {
          valid: false,
          error: 'Invalid OpenAI API key format. Should start with "sk-"',
        };
      }
      break;

    case 'anthropic':
      // Anthropic keys start with 'sk-ant-'
      if (!apiKey.startsWith('sk-ant-')) {
        return {
          valid: false,
          error: 'Invalid Anthropic API key format. Should start with "sk-ant-"',
        };
      }
      break;

    case 'gitlab':
      // GitLab tokens are 20+ characters
      if (apiKey.length < 20) {
        return {
          valid: false,
          error: 'Invalid GitLab token format. Token should be at least 20 characters',
        };
      }
      break;

    case 'slack':
      // Slack bot tokens start with 'xoxb-'
      if (!apiKey.startsWith('xoxb-')) {
        return {
          valid: false,
          error: 'Invalid Slack bot token format. Should start with "xoxb-"',
        };
      }
      break;

    case 'jira':
      // Jira API tokens are typically 24 characters
      if (apiKey.length < 20) {
        return {
          valid: false,
          error: 'Invalid Jira API token format',
        };
      }
      break;

    default:
      // For other providers, just check it's not empty
      if (apiKey.length < 5) {
        return {
          valid: false,
          error: 'API key is too short',
        };
      }
  }

  return { valid: true };
}

async function testIntegration(provider: string, apiKey: string): Promise<any> {
  switch (provider) {
    case 'github': {
      const { Octokit } = await import('@octokit/rest');
      const octokit = new Octokit({ auth: apiKey });
      try {
        const { data: user } = await octokit.users.getAuthenticated();
        return {
          success: true,
          message: `Connected as ${user.login}`,
          user: {
            login: user.login,
            name: user.name,
            email: user.email,
          },
        };
      } catch (error: any) {
        return {
          success: false,
          error: 'Failed to connect to GitHub: ' + error.message,
        };
      }
    }

    case 'openai': {
      try {
        const response = await fetch('https://api.openai.com/v1/models', {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          return {
            success: true,
            message: `Connected to OpenAI. Available models: ${data.data.length}`,
          };
        } else {
          const error = await response.json();
          return {
            success: false,
            error: 'Failed to connect to OpenAI: ' + error.error?.message,
          };
        }
      } catch (error: any) {
        return {
          success: false,
          error: 'Failed to connect to OpenAI: ' + error.message,
        };
      }
    }

    case 'slack': {
      try {
        const response = await fetch('https://slack.com/api/auth.test', {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
          },
        });
        
        const data = await response.json();
        
        if (data.ok) {
          return {
            success: true,
            message: `Connected to Slack workspace: ${data.team}`,
            workspace: data.team,
            user: data.user,
          };
        } else {
          return {
            success: false,
            error: 'Failed to connect to Slack: ' + data.error,
          };
        }
      } catch (error: any) {
        return {
          success: false,
          error: 'Failed to connect to Slack: ' + error.message,
        };
      }
    }

    default:
      return {
        success: true,
        message: 'API key saved. Testing not implemented for this provider yet.',
      };
  }
}

export default router;
