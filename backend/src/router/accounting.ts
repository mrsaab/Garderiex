import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';
import type { Context } from '../trpc/context.js';

export const accountingRouter = router({
  list: publicProcedure
    .input(z.object({
      childId: z.number().optional(),
      status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'CANCELLED']).optional(),
    }))
    .query(async ({ input, ctx }: { input: { childId?: number; status?: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED' }; ctx: Context }) => {
      const where: {
        childId?: number;
        status?: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
      } = {};
      if (input.childId) {
        where.childId = input.childId;
      }
      if (input.status) {
        where.status = input.status;
      }

      const payments = await ctx.prisma.payment.findMany({
        where,
        orderBy: { dueDate: 'asc' },
      });

      return payments;
    }),

  create: publicProcedure
    .input(z.object({
      childId: z.number().optional(),
      amount: z.number(),
      dueDate: z.string().transform((str: string) => new Date(str)),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }: { input: { childId?: number; amount: number; dueDate: Date; notes?: string }; ctx: Context }) => {
      const payment = await ctx.prisma.payment.create({
        data: input,
      });

      return payment;
    }),

  updateStatus: publicProcedure
    .input(z.object({
      id: z.number(),
      status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'CANCELLED']),
      paidDate: z.string().transform((str: string) => new Date(str)).optional(),
      paymentMethod: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }: { input: { id: number; status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED'; paidDate?: Date; paymentMethod?: string }; ctx: Context }) => {
      const { id, ...data } = input;
      const payment = await ctx.prisma.payment.update({
        where: { id },
        data,
      });

      return payment;
    }),
});
