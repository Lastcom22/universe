import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';

export const permissionRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.permission.findMany();
  }),

  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ctx, input}) => {
    return ctx.prisma.permission.findUnique({
        where: {
            id: input.id
        }
    }
    );
  })
  
}); 
