#!/bin/bash

# QA Nexus API Setup Script

set -e

echo "🚀 QA Nexus API Setup"
echo "====================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker is running${NC}"

# Copy .env if not exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}📋 Creating .env file...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit .env with your credentials${NC}"
else
    echo -e "${GREEN}✅ .env file exists${NC}"
fi

# Start infrastructure
echo ""
echo -e "${YELLOW}🐳 Starting infrastructure services...${NC}"
docker-compose up -d postgres redis minio

# Wait for services to be ready
echo ""
echo -e "${YELLOW}⏳ Waiting for services to be ready...${NC}"
sleep 5

# Check if services are healthy
if docker-compose ps | grep -q "healthy"; then
    echo -e "${GREEN}✅ Services are healthy${NC}"
else
    echo -e "${YELLOW}⚠️  Waiting a bit more...${NC}"
    sleep 5
fi

# Install dependencies
echo ""
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm install

# Generate Prisma client
echo ""
echo -e "${YELLOW}🔧 Generating Prisma client...${NC}"
npx prisma generate

# Run migrations
echo ""
echo -e "${YELLOW}🗄️  Running database migrations...${NC}"
npx prisma migrate dev --name init

# Seed database
echo ""
echo -e "${YELLOW}🌱 Seeding database...${NC}"
npx ts-node prisma/seed.ts

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "🎉 QA Nexus API is ready!"
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "The API will be available at:"
echo "  http://localhost:3001"
echo ""
echo "Demo credentials:"
echo "  Email: demo@qanexus.io"
echo "  Password: demo123"
echo ""
echo "Services:"
echo "  API:       http://localhost:3001"
echo "  Postgres:  localhost:5432"
echo "  Redis:     localhost:6379"
echo "  MinIO:     http://localhost:9001 (minioadmin/minioadmin)"
