# QA Nexus API

Backend API for QA Nexus - Multi-Agent Quality Platform

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Git

### Development Setup

1. **Clone and navigate to the project:**
```bash
cd qanexus-api
```

2. **Copy environment variables:**
```bash
cp .env.example .env
# Edit .env with your credentials
```

3. **Start infrastructure services:**
```bash
docker-compose up -d postgres redis minio
```

4. **Install dependencies:**
```bash
npm install
```

5. **Generate Prisma client:**
```bash
npm run db:generate
```

6. **Run database migrations:**
```bash
npm run db:migrate
```

7. **Seed database:**
```bash
npm run db:seed
```

8. **Start development server:**
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### Using Docker (Alternative)

Start all services including the API:

```bash
docker-compose up -d
```

## 📁 Project Structure

```
qanexus-api/
├── src/
│   ├── agents/          # Agent implementations
│   │   └── codeReviewAgent.ts
│   ├── config/          # Configuration
│   │   └── index.ts
│   ├── middleware/      # Express middlewares
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── requestValidator.ts
│   ├── routes/          # API routes
│   │   ├── auth.ts
│   │   ├── agents.ts
│   │   ├── billing.ts
│   │   ├── executions.ts
│   │   ├── repositories.ts
│   │   ├── teams.ts
│   │   ├── users.ts
│   │   ├── webhooks.ts
│   │   └── workflows.ts
│   ├── services/        # Business logic
│   │   ├── queueService.ts
│   │   └── githubService.ts
│   ├── utils/           # Utilities
│   │   └── validationSchemas.ts
│   └── index.ts         # Entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data
├── docker-compose.yml   # Docker services
├── Dockerfile.dev       # Development Dockerfile
└── package.json
```

## 🔑 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `REDIS_URL` | Redis connection string | Yes |
| `JWT_SECRET` | Secret for JWT signing | Yes |
| `GITHUB_APP_ID` | GitHub App ID | For GitHub integration |
| `GITHUB_PRIVATE_KEY` | GitHub App private key | For GitHub integration |
| `GITHUB_WEBHOOK_SECRET` | GitHub webhook secret | For GitHub integration |
| `STRIPE_SECRET_KEY` | Stripe secret key | For billing |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | For billing |
| `OPENAI_API_KEY` | OpenAI API key | For AI features |

## 📚 API Documentation

### Authentication

All API endpoints (except auth routes) require a Bearer token:

```
Authorization: Bearer <jwt_token>
```

### Endpoints

#### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/github` - GitHub OAuth

#### Teams
- `GET /api/teams` - List user's teams
- `POST /api/teams` - Create team
- `GET /api/teams/:id` - Get team details
- `PATCH /api/teams/:id` - Update team
- `DELETE /api/teams/:id` - Delete team
- `GET /api/teams/:id/members` - List team members
- `POST /api/teams/:id/members` - Invite member
- `DELETE /api/teams/:id/members/:memberId` - Remove member

#### Agents
- `GET /api/agents?teamId=` - List agents
- `POST /api/agents` - Create agent
- `GET /api/agents/:id` - Get agent details
- `PATCH /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent
- `GET /api/agents/types/list` - List available agent types

#### Workflows
- `GET /api/workflows?teamId=` - List workflows
- `POST /api/workflows` - Create workflow
- `GET /api/workflows/:id` - Get workflow details
- `PATCH /api/workflows/:id` - Update workflow
- `DELETE /api/workflows/:id` - Delete workflow

#### Executions
- `GET /api/executions?teamId=` - List executions
- `POST /api/executions` - Trigger execution
- `GET /api/executions/:id` - Get execution details
- `POST /api/executions/:id/cancel` - Cancel execution
- `GET /api/executions/:id/logs` - Get execution logs

#### Repositories
- `GET /api/repositories?teamId=` - List repositories
- `POST /api/repositories` - Connect repository
- `DELETE /api/repositories/:id` - Disconnect repository

#### Webhooks
- `POST /api/webhooks/github` - GitHub webhook handler

#### Billing
- `GET /api/billing?teamId=` - Get billing info
- `POST /api/billing/checkout` - Create checkout session
- `POST /api/billing/webhook` - Stripe webhook

## 🧪 Testing

```bash
# Run tests
npm test

# Run linter
npm run lint
```

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Docker Production

```bash
docker build -t qanexus-api .
docker run -p 3001:3001 --env-file .env qanexus-api
```

## 📊 Database Schema

See `prisma/schema.prisma` for the complete database schema.

### Key Entities

- **User** - Platform users
- **Team** - Organizations/teams
- **Agent** - QA agents configuration
- **Workflow** - Automation workflows
- **Execution** - Agent execution runs
- **Issue** - Issues found by agents
- **Repository** - Connected Git repositories

## 🔧 Development

### Adding a New Agent

1. Create agent class in `src/agents/`
2. Add agent type to `AgentType` enum in schema
3. Implement `execute()` method
4. Add to QueueService processor

### Adding a New Route

1. Create route file in `src/routes/`
2. Add validation schema in `src/utils/validationSchemas.ts`
3. Register route in `src/index.ts`

## 📄 License

MIT
