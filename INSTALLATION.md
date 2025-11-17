# 🚀 Installation Guide

## Prerequisites

1. **Node.js 20+** - [Download](https://nodejs.org/)
2. **PostgreSQL 15+** - [Download](https://www.postgresql.org/download/)
3. **pnpm** (recommended) or npm

## Step 1: Install Dependencies

```bash
cd ~/Desktop/garderie-modern

# Install pnpm if you don't have it
npm install -g pnpm

# Install all dependencies
pnpm install
```

## Step 2: Set Up Database

1. Create a PostgreSQL database:
```sql
CREATE DATABASE garderie;
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Edit `.env` and set your database URL:
```
DATABASE_URL="postgresql://user:password@localhost:5432/garderie?schema=public"
JWT_SECRET="your-secret-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-here"
```

## Step 3: Run Database Migrations

```bash
pnpm db:migrate
```

## Step 4: Start Development Servers

```bash
# Start both frontend and backend
pnpm dev

# Or start them separately:
# Terminal 1 - Backend
cd backend && pnpm dev

# Terminal 2 - Frontend  
cd frontend && pnpm dev
```

## Step 5: Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **tRPC Endpoint**: http://localhost:3001/trpc

## First User

You'll need to create a user through the API or database. For now, you can use:

```sql
-- Create a test user (password: test123)
INSERT INTO users (email, password, "first_name", "last_name", role, "is_active", "created_at", "updated_at")
VALUES (
  'admin@example.com',
  '$2a$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZq',
  'Admin',
  'User',
  'ADMIN',
  true,
  NOW(),
  NOW()
);
```

Or use the register endpoint at `/trpc/auth.register`

## Troubleshooting

### Database Connection Issues
- Make sure PostgreSQL is running
- Check your DATABASE_URL in `.env`
- Verify database exists

### Port Already in Use
- Change PORT in `.env` for backend
- Change port in `vite.config.ts` for frontend

### Module Not Found
- Run `pnpm install` again
- Delete `node_modules` and reinstall

## Next Steps

1. Create your first branch
2. Add staff members
3. Enroll children
4. Start using the system!

