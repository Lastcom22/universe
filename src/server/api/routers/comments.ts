/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {  z } from 'zod';

import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const commentRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.comment.findMany({
      include: {
        idea: true,
        user: true,
      }
    });
  }),
  getCommentsIdea: protectedProcedure.input(z.object({ideaId: z.string()})).query(({ ctx, input }) => {
    return ctx.prisma.comment.findMany({
      where: {
        ideaId: input.ideaId,
      },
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
  create: protectedProcedure
    .input(
      z.object({
        body: z.string(),
        isContribution: z.boolean(),
        userId: z.string(),
        ideaId: z.string(), 
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { userId, ideaId, ...data } = input;

      return ctx.prisma.comment.create({
        data: {
          ...data,
          user: {
            connect: {
              id: userId
            }
          },
          idea: {
            connect: {
              id: ideaId
            }
          },
        }
      });
    }),


    //const deleteUser = await prisma.user.delete({
//   where: {
//     email: 'bert@prisma.io',
//   },
// })


    // delete: protectedProcedure.input(z.object({id: z.string()}))
    // .mutation(async ({ ctx, input }) => {
    //   const { userId, ideaId, ...data } = input;

    //   return ctx.prisma.comment.delete({
    //     data: {
    //       ...data,
    //       user: {
    //         connect: {
    //           id: userId
    //         }
    //       },
    //       idea: {
    //         connect: {
    //           id: ideaId
    //         }
    //       },
    //     }
    //   });
    // }),
  
});
