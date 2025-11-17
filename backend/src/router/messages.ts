import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const messagesRouter = router({
  list: publicProcedure
    .input(z.object({
      userId: z.number().optional(),
      unreadOnly: z.boolean().default(false),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        recipientId?: number;
        isRead?: boolean;
      } = {};
      
      if (input.userId) {
        where.recipientId = input.userId;
      }
      if (input.unreadOnly) {
        where.isRead = false;
      }

      const messages = await ctx.prisma.message.findMany({
        where,
        include: {
          sender: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      return messages;
    }),
});

