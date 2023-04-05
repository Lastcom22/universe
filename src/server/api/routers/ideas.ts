import { string, z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const ideasRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.idea.findMany({
      include: {
        category: true,
        status: true,
        comments: true,
        userInteractions: true,
        createdBy: true
      }
    });
  }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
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
        throw new Error('No initial status found');
      }

      if (!initialStatus) {
        throw new Error('No initial status found');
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
    }),
  increaseViews: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        userId: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, userId } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id
          }
        });
        
        await tx.ideaToUser.upsert({
          create: {
            userId: userId,
            ideaId: id,
            hasView: true,
            hasLiked: false,
          },
          update: {
            hasView: true
          },
          where: {
            userId_ideaId: {userId, ideaId: id}
          }
        })

        return tx.idea.update({
          data: {
            totalViews: idea.totalViews + 1
          },
          where: {
            id
          }
        });
        
      });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        image: z.string().optional(),
        // category: z.object({
        //   name: z.string().optional(),
        //   color: z.string().optional(),
        //   image: z.string().optional(),
        // }),
        isPromising: z.boolean().optional(),
        totalComments: z.number().optional(),
        totalViews: z.number().optional(),
        totalLikes: z.number().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input; //category
      return ctx.prisma.idea.update({
        data: {
          ...data
          // category: {
          //   upsert: {
          //     create: category,
          //     update: category,
          //   }
          // }
        },
        where: {
          id
        }
      });
    })
});
