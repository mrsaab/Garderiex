# 🚀 Garderie Modern - Daycare Management System

A modern, full-stack daycare management system built with:
- **Frontend**: SvelteKit 5 + TypeScript + Tailwind CSS + ShadCN-Svelte
- **Backend**: Node.js + TypeScript + tRPC + Prisma
- **Database**: PostgreSQL (with MySQL compatibility layer)
- **Real-time**: WebSockets for live updates

## 🏗️ Project Structure

```
garderie-modern/
├── frontend/          # SvelteKit application
├── backend/           # Node.js API server
├── shared/            # Shared types and utilities
├── database/          # Prisma schema and migrations
└── docker/            # Docker configurations
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- pnpm (recommended) or npm

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
pnpm db:migrate

# Start development servers
pnpm dev
```

## 📚 Documentation

See [MODERNIZATION_PLAN.md](./MODERNIZATION_PLAN.md) for full details.

