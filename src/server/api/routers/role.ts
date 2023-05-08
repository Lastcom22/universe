import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const roleRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.role.findMany();
  }),

  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ctx, input}) => {
    return ctx.prisma.role.findUnique({
        where: {
            id: input.id
        }
    }
    );
  })
  
}); 
