import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import type { Countries } from '@prisma/client';
import { z } from 'zod';

export const citiesRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.cities.findMany({
      include: {
        Countries: true
      }
    });
  }),

  getAllWithUsersFilter: publicProcedure.query(async ({ ctx }) => {
    const cities = await ctx.prisma.cities.findMany({
      where: {
        userDetails: {
          some: {
            user: {
              createdByIdea: {
                some: {
                  active: true
                }
              }
            }
          }
        }
      },
      include: {
        Countries: true
      }
    });
  
    const countriesMap = new Map<string, Countries>();
  
    const countries = cities.reduce<Countries[]>((acc, city) => {
     
      const country = city.Countries; 
    if (country && country.name && !countriesMap.has(country.name)) {
      countriesMap.set(country.name, country);
      acc.push(country);
    }
      return acc;
    }, []);
  
    return { cities, countries };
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
  delete: protectedProcedure.input(z.string()).mutation(({ ctx, input }) => {
    return ctx.prisma.cities.delete({ where: { id: input } });
  })
});
