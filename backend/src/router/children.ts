import { router, publicProcedure } from '../trpc/trpc.js';
import { z } from 'zod';

const createChildSchema = z.object({
  firstName: z.string().min(1),
  middleName: z.string().optional(),
  lastName: z.string().min(1),
  dateOfBirth: z.string().transform((str: string) => new Date(str)),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  branchId: z.number(),
  classId: z.number().optional(),
  parentId: z.number().optional(),
});

const updateChildSchema = createChildSchema.partial().extend({
  id: z.number(),
});

export const childrenRouter = router({
  list: publicProcedure
    .input(z.object({
      branchId: z.number().optional(),
      classId: z.number().optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input, ctx }) => {
      const where: {
        branchId?: number;
        classId?: number;
        OR?: Array<{
          firstName?: { contains: string; mode: 'insensitive' };
          lastName?: { contains: string; mode: 'insensitive' };
        }>;
      } = {};
      
      if (input.branchId) where.branchId = input.branchId;
      if (input.classId) where.classId = input.classId;
      if (input.search) {
        where.OR = [
          { firstName: { contains: input.search, mode: 'insensitive' } },
          { lastName: { contains: input.search, mode: 'insensitive' } },
        ];
      }

      const [children, total] = await Promise.all([
        ctx.prisma.child.findMany({
          where,
          include: {
            branch: true,
            class: true,
            parent: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          orderBy: { createdAt: 'desc' },
        }),
        ctx.prisma.child.count({ where }),
      ]);

      return {
        children,
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          pages: Math.ceil(total / input.limit),
        },
      };
    }),

  get: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const child = await ctx.prisma.child.findUnique({
        where: { id: input.id },
        include: {
          branch: true,
          class: true,
          parent: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          attendance: {
            take: 30,
            orderBy: { date: 'desc' },
          },
          dailyReports: {
            take: 10,
            orderBy: { date: 'desc' },
          },
        },
      });

      if (!child) {
        throw new Error('Child not found');
      }

      return child;
    }),

  create: publicProcedure
    .input(createChildSchema)
    .mutation(async ({ input, ctx }) => {
      const child = await ctx.prisma.child.create({
        data: input,
        include: {
          branch: true,
          class: true,
          parent: true,
        },
      });

      return child;
    }),

  update: publicProcedure
    .input(updateChildSchema)
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;
      
      const child = await ctx.prisma.child.update({
        where: { id },
        data,
        include: {
          branch: true,
          class: true,
          parent: true,
        },
      });

      return child;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await ctx.prisma.child.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

