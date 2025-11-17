import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import type { inferAsyncReturnType } from '@trpc/server';
import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';

const prisma = new PrismaClient();

export async function createContext({ req }: CreateExpressContextOptions) {
  // Extract token from Authorization header
  const authHeader = req.headers.authorization;
  let userId: number | null = null;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const jwt = await import('jsonwebtoken');
      const jwtSecret = process.env.JWT_SECRET || 'default-secret-change-in-production';
      const decoded = jwt.default.verify(token, jwtSecret) as { userId: number; email: string };
      userId = decoded.userId;
    } catch (e) {
      // Invalid token, userId remains null
    }
  }

  return {
    prisma,
    userId,
  };
}

export type Context = inferAsyncReturnType<typeof createContext>;

