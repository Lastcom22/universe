import { number, z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { Input } from 'postcss';

interface PageInfoProps {
  take: number,
  skip: number
}


export const ideasRouter = createTRPCRouter({
  getAll: protectedProcedure.input(z.object({
    take: z.number().optional(),
    skip: z.number().optional(),
    filters: z.object({
      AND: z.array(z.object({
        OR: z.array(z.object({
          title: z.object({
            contains: z.string().optional()
          }).optional(),
          description: z.object({
            contains: z.string().optional()
          }).optional(),
        })).optional(),
        statusId: z.string().optional()
      }))
    }).optional(),
    sort: z.object({
      totalComments: z.enum(["asc", "desc"]).optional(),
      totalViews: z.enum(["asc", "desc"]).optional(),
      createdAt: z.enum(["asc", "desc"]).optional()
    }).optional()
  }).optional())
  .query(({ ctx, input }) => {
    return ctx.prisma.$transaction([
      ctx.prisma.idea.findMany({      
        take: input?.take ?? 100,
        skip: input?.skip ?? 0,
        where: input?.filters ?? undefined,
        orderBy: input?.sort ?? undefined,
        include: {
          category: true,
          status: true,
          comments: true,
          userInteractions: true,
          createdBy: true
        }
      }),
      ctx.prisma.idea.count({
        where: input?.filters ?? undefined,
      })
    ])
  }),
  get: protectedProcedure.input(z.object({id: z.string()})).query(({ ctx, input }) => {
    return ctx.prisma.idea.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        category: true,
        status: true,
        comments: true,
        userInteractions: true,
        createdBy: true
      }
    });
  }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        description: z.string(),
        categoryId: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { categoryId, ...data } = input;
      const initialStatus = await ctx.prisma.lifeCycle.findFirst({
        where: {
          isInitial: true
        }
      });

      if (!initialStatus) {
        throw new Error("No initial status found")
      }

      if (!initialStatus) {
        throw new Error("No initial status found")
      }

      return ctx.prisma.idea.create({
        data: {
          ...data,
          authors: {
            connect: {
              id: ctx.session.user.id
            }
          },
          createdBy: {
            connect: {
              id: ctx.session.user.id
            }
          },
          updatedBy: {
            connect: {
              id: ctx.session.user.id
            }
          },
          category: {
            connect: {
              id: categoryId
            }
          },
          status: {
            connect: {
              id: initialStatus.id
            }
          }
        }
      });
    })
});
