import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';

const loginSchema = z.object({
  usernameOrEmail: z.string().min(1),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(['PARENT', 'STAFF']).default('PARENT'),
});

function generateTokens(userId: number, email: string) {
  const jwtSecret: string = process.env.JWT_SECRET || 'default-secret-change-in-production';
  const jwtRefreshSecret: string = process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-in-production';
  
  const accessToken = jwt.sign(
    { userId, email },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' } as SignOptions
  );
  
  const refreshToken = jwt.sign(
    { userId, email },
    jwtRefreshSecret,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' } as SignOptions
  );
  
  return { accessToken, refreshToken };
}

export const authRouter = router({
  login: publicProcedure
    .input(loginSchema)
    .mutation(async ({ input, ctx }) => {
      // Try to find user by email or username
      const user = await ctx.prisma.user.findFirst({
        where: {
          OR: [
            { email: input.usernameOrEmail },
            { username: input.usernameOrEmail },
          ],
        },
        include: { branch: true },
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      const isValid = await bcrypt.compare(input.password, user.password);
      if (!isValid) {
        throw new Error('Invalid credentials');
      }

      if (!user.isActive) {
        throw new Error('Account is inactive');
      }

      // Update last login
      await ctx.prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      const { accessToken, refreshToken } = generateTokens(user.id, user.email);

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          branch: user.branch,
        },
        accessToken,
        refreshToken,
      };
    }),

  register: publicProcedure
    .input(registerSchema)
    .mutation(async ({ input, ctx }) => {
      const existing = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (existing) {
        throw new Error('User already exists');
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);

      const user = await ctx.prisma.user.create({
        data: {
          email: input.email,
          password: hashedPassword,
          firstName: input.firstName,
          lastName: input.lastName,
          role: input.role,
        },
        include: { branch: true },
      });

      const { accessToken, refreshToken } = generateTokens(user.id, user.email);

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        accessToken,
        refreshToken,
      };
    }),

  me: publicProcedure
    .query(async ({ ctx }) => {
      if (!ctx.userId) {
        return null;
      }

      const user = await ctx.prisma.user.findUnique({
        where: { id: ctx.userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      });

      return user;
    }),
});

