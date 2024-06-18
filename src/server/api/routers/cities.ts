import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin, publicProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const citiesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.cities.findMany({
      include: {
        Countries: true
      }
    });
  }),

  getCityByCountryId: publicProcedure.input(z.string()).query(({ ctx, input }) => {
    return ctx.prisma.cities.findMany({
      where: {
        Countries: {
          id: input
        }
      }
    });
  }),

  getCityById: publicProcedure.input(z.string()).query(({ ctx, input }) => {
    return ctx.prisma.cities.findFirst({
      where: {
        userDetails: {
          some: {
            id: {
              in: input
            }
          }
        }
      },
      include: {
        Countries: true
      }
    });
  }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        country: z.string(),
        latitude: z.string(),
        longitude: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.cities.create({
        data: {
          name: input.name,
          Countries: { connect: { id: input.country } },
          latitude: input.latitude,
          longitude: input.longitude
        }
      });
    }),
  delete: protectedProcedureAdmin.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.cities.delete({ where: { id: input } });
  })
});
