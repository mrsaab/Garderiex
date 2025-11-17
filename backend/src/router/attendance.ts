import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const attendanceRouter = router({
  checkIn: publicProcedure
    .input(z.object({
      childId: z.number(),
      date: z.string().transform((str: string) => new Date(str)),
    }))
    .mutation(async ({ input, ctx }) => {
      const attendance = await ctx.prisma.attendance.upsert({
        where: {
          childId_date: {
            childId: input.childId,
            date: input.date,
          },
        },
        update: {
          checkIn: new Date(),
          status: 'PRESENT',
        },
        create: {
          childId: input.childId,
          date: input.date,
          checkIn: new Date(),
          status: 'PRESENT',
        },
      });

      return attendance;
    }),

  checkOut: publicProcedure
    .input(z.object({
      childId: z.number(),
      date: z.string().transform((str: string) => new Date(str)),
    }))
    .mutation(async ({ input, ctx }) => {
      const attendance = await ctx.prisma.attendance.update({
        where: {
          childId_date: {
            childId: input.childId,
            date: input.date,
          },
        },
        data: {
          checkOut: new Date(),
        },
      });

      return attendance;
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

      const attendance = await ctx.prisma.attendance.findMany({
        where,
        include: {
          child: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              class: true,
            },
          },
        },
        orderBy: { date: 'desc' },
      });

      return attendance;
    }),
});

