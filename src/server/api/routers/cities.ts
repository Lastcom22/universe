import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const citiesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.cities.findMany();
  }),

  create: protectedProcedure.input(z.object({
    name: z.string(),
    country: z.string(),
    latitude: z.string(),
    longitude: z.string(),
  })).mutation(({ctx, input}) => {
    return ctx.prisma.cities.create({
      data: {
        name: input.name,
        country: input.country,
        latitude: input.latitude,
        longitude: input.longitude,
      }
    })
  }),
  delete: protectedProcedure.input(z.string()).mutation(({ctx, input}) => {return ctx.prisma.cities.delete({where: {id: input}})})
}); 
