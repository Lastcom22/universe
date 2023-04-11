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
  
});
