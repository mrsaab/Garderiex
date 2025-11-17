import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const medicalRouter = router({
  list: publicProcedure
    .input(z.object({
      childId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        childId?: number;
      } = {};
      if (input.childId) {
        where.childId = input.childId;
      }

      const records = await ctx.prisma.medicalRecord.findMany({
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

      return records;
    }),

  create: publicProcedure
    .input(z.object({
      childId: z.number(),
      recordType: z.enum(['VACCINATION', 'ILLNESS', 'INJURY', 'MEDICATION', 'ALLERGY', 'CHECKUP', 'OTHER']),
      date: z.string().transform((str: string) => new Date(str)),
      description: z.string(),
      doctor: z.string().optional(),
      notes: z.string().optional(),
      attachments: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const record = await ctx.prisma.medicalRecord.create({
        data: input,
        include: {
          child: true,
        },
      });

      return record;
    }),
});

