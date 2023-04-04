import {  z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const ideaToUserRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaToUser.findMany({
      include: {
        idea: true,
        user: true,
        
      }
    });
  }),
  get: protectedProcedure.input(z.object({userId: z.string(), ideaId: z.string(), })).query(({ ctx, input }) => {
    return ctx.prisma.ideaToUser.findUnique({
      where: {
        userId_ideaId: {
          ideaId: input.ideaId,
          userId: input.userId
        }
        },
      include: {
        idea: true,
        user: true,
      }
    });
  }),
  // create: protectedProcedure
  //   .input(
  //     z.object({
  //       title: z.string(),
  //       description: z.string(),
  //       categoryId: z.string()
  //     })
  //   )
  //   .mutation(async ({ ctx, input }) => {
  //     const { categoryId, ...data } = input;
  //     const initialStatus = await ctx.prisma.lifeCycle.findFirst({
  //       where: {
  //         isInitial: true
  //       }
  //     });

  //     if (!initialStatus) {
  //       throw new Error("No initial status found")
  //     }

  //     if (!initialStatus) {
  //       throw new Error("No initial status found")
  //     }

  //     return ctx.prisma.idea.create({
  //       data: {
  //         ...data,
  //         authors: {
  //           connect: {
  //             id: ctx.session.user.id
  //           }
  //         },
  //         createdBy: {
  //           connect: {
  //             id: ctx.session.user.id
  //           }
  //         },
  //         updatedBy: {
  //           connect: {
  //             id: ctx.session.user.id
  //           }
  //         },
  //         category: {
  //           connect: {
  //             id: categoryId
  //           }
  //         },
  //         status: {
  //           connect: {
  //             id: initialStatus.id
  //           }
  //         }
  //       }
  //     });
  //   })
});
