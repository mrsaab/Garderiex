import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

export const staffRouter = router({
  list: publicProcedure
    .input(z.object({
      branchId: z.number().optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        user?: {
          branchId?: number;
          OR?: Array<{
            firstName?: { contains: string; mode: 'insensitive' };
            lastName?: { contains: string; mode: 'insensitive' };
          }>;
        };
      } = {};
      
      if (input.branchId) {
        where.user = { branchId: input.branchId };
      }
      if (input.search) {
        where.user = {
          ...where.user,
          OR: [
            { firstName: { contains: input.search, mode: 'insensitive' } },
            { lastName: { contains: input.search, mode: 'insensitive' } },
          ],
        };
      }

      const [staff, total] = await Promise.all([
        ctx.prisma.staff.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
              },
            },
            classes: true,
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { createdAt: 'desc' },
        }),
        ctx.prisma.staff.count({ where }),
      ]);

      return {
        staff,
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          pages: Math.ceil(total / input.limit),
        },
      };
    }),
});

