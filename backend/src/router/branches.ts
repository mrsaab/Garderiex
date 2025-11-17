import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const branchesRouter = router({
  list: publicProcedure
    .query(async ({ ctx }) => {
      const branches = await ctx.prisma.branch.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              children: true,
              classes: true,
              users: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      return branches;
    }),

  get: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const branch = await ctx.prisma.branch.findUnique({
        where: { id: input.id },
        include: {
          classes: true,
          _count: {
            select: {
              children: true,
              users: true,
            },
          },
        },
      });

      if (!branch) {
        throw new Error('Branch not found');
      }

      return branch;
    }),

  create: publicProcedure
    .input(z.object({
      name: z.string().min(1),
      address: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const branch = await ctx.prisma.branch.create({
        data: input,
      });

      return branch;
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      address: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      const branch = await ctx.prisma.branch.update({
        where: { id },
        data,
      });

      return branch;
    }),
});

