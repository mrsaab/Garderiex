import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const classesRouter = router({
  list: publicProcedure
    .input(z.object({
      branchId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        isActive: boolean;
        branchId?: number;
      } = { isActive: true };
      if (input.branchId) {
        where.branchId = input.branchId;
      }

      const classes = await ctx.prisma.class.findMany({
        where,
        include: {
          branch: true,
          _count: {
            select: {
              children: true,
              staff: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      return classes;
    }),

  create: publicProcedure
    .input(z.object({
      name: z.string().min(1),
      branchId: z.number(),
      capacity: z.number().default(20),
      ageMin: z.number().optional(),
      ageMax: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const classItem = await ctx.prisma.class.create({
        data: input,
        include: { branch: true },
      });

      return classItem;
    }),
});

