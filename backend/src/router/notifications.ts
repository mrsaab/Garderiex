import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const notificationsRouter = router({
  list: publicProcedure
    .input(z.object({
      userId: z.number(),
      unreadOnly: z.boolean().default(false),
    }))
    .query(async ({ input, ctx }) => {
      const where: any = {
        userId: input.userId,
      };

      if (input.unreadOnly) {
        where.isRead = false;
      }

      const notifications = await ctx.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      return notifications;
    }),

  markRead: publicProcedure
    .input(z.object({
      id: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      await ctx.prisma.notification.update({
        where: { id: input.id },
        data: { isRead: true },
      });

      return { success: true };
    }),
});

