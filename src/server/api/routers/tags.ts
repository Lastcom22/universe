import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const tagRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.tags.findMany();
  }),

  create: protectedProcedure.input(z.object({
    name: z.string(),
    color: z.string()
  })).mutation(({ctx, input}) => {
    return ctx.prisma.tags.create({
      data: {
        name: input.name,
        color: input.color
      }
    })
  }),
  
  delete: protectedProcedure.input(z.string()).mutation(({ctx, input}) => {return ctx.prisma.tags.delete({where: {id: input}})})
}); 
  