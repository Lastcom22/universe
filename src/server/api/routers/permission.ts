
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
  }),
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        identification: z.string(),
        rolesId: z.array((z.string()))
      })
    )
    .mutation(({ ctx, input }) => {
      const { rolesId, ...data } = input;

      const permission = {
        ...data,
        roles: {
          connect: rolesId.map((r) => ({id: r}))
        }
      };

      return ctx.prisma.permission.create({data: permission})
    }

    )
  
}); 