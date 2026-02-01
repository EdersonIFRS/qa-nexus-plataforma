# Contributing to QA Nexus API

## Development Workflow

### 1. Setup
```bash
./setup.sh
```

### 2. Start Development
```bash
npm run dev
```

### 3. Make Changes
- Edit code
- Test locally
- Run linter: `npm run lint`

### 4. Database Changes
```bash
# After modifying schema.prisma
npx prisma migrate dev --name your_migration_name

# Generate client
npx prisma generate
```

## Project Conventions

### File Naming
- Routes: `kebab-case.ts`
- Services: `camelCase.ts`
- Models: `PascalCase`

### Code Style
- Use TypeScript strict mode
- Always type function parameters and returns
- Use async/await, not callbacks
- Handle errors properly

### API Design
- Use REST conventions
- Return `{ success: true, data: ... }` format
- Use appropriate HTTP status codes
- Validate all inputs with Zod

## Adding a New Agent

1. Create file in `src/agents/`
2. Implement `execute()` method
3. Add to QueueService
4. Add tests

## Testing

```bash
# Run all tests
npm test

# Run specific test
npm test -- agents/codeReview
```

## Commit Messages

```
feat: add new agent
fix: correct issue with GitHub webhook
docs: update API documentation
refactor: improve queue performance
test: add unit tests for auth
```
