import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const reportsRouter = router({
  create: publicProcedure
    .input(z.object({
      childId: z.number(),
      date: z.string().transform((str: string) => new Date(str)),
      meals: z.string().optional(),
      activities: z.string().optional(),
      napTime: z.number().optional(),
      mood: z.string().optional(),
      notes: z.string().optional(),
      photos: z.string().optional(),
      isDraft: z.boolean().default(false),
    }))
    .mutation(async ({ input, ctx }) => {
      const report = await ctx.prisma.dailyReport.upsert({
        where: {
          childId_date: {
            childId: input.childId,
            date: input.date,
          },
        },
        update: input,
        create: input,
      });

      return report;
    }),

  list: publicProcedure
    .input(z.object({
      childId: z.number().optional(),
      branchId: z.number().optional(),
      startDate: z.string().transform((str: string) => new Date(str)),
      endDate: z.string().transform((str: string) => new Date(str)),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        date: { gte: Date; lte: Date };
        childId?: number;
        child?: { branchId: number };
      } = {
        date: {
          gte: input.startDate,
          lte: input.endDate,
        },
      };

      if (input.childId) {
        where.childId = input.childId;
      }
      if (input.branchId) {
        where.child = { branchId: input.branchId };
      }

      const reports = await ctx.prisma.dailyReport.findMany({
        where,
        include: {
          child: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { date: 'desc' },
      });

      return reports;
    }),
});

