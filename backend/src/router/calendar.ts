import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const calendarRouter = router({
  list: publicProcedure
    .input(z.object({
      startDate: z.string().transform((str: string) => new Date(str)),
      endDate: z.string().transform((str: string) => new Date(str)),
      branchId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        startDate: { lte: Date };
        OR: Array<{ endDate: null } | { endDate: { gte: Date } }>;
        branchId?: number;
      } = {
        startDate: {
          lte: input.endDate,
        },
        OR: [
          { endDate: null },
          { endDate: { gte: input.startDate } },
        ],
      };

      if (input.branchId) {
        where.branchId = input.branchId;
      }

      const events = await ctx.prisma.calendarEvent.findMany({
        where,
        orderBy: { startDate: 'asc' },
      });

      return events;
    }),
});

