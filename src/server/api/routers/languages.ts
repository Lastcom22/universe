import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const languageRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.language.findMany({
      where: {
        active: true
      }
    });
  }),

  getAllPublic: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.language.findMany({
      where: {
        active: true
      }
    });
  }),

  getAllFromTable: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.language.findMany({
      orderBy: [
        {
          active: 'desc',
        },
        {
          name: 'asc',
        },
      ],
    });
  }),
  getId: publicProcedure.input(z.object({ abbreviation: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.language.findUniqueOrThrow({ where: { abbreviation: input.abbreviation.toUpperCase() } }).then((val) => val.id);
  }),
  
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        abbreviation: z.string(),
        active: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.language.create({
        data: {
          name: input.name,
          abbreviation: input.abbreviation,
          active: input.active
        }
      });
    }),

  activate: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        active: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { active } = input;

      return ctx.prisma.language.update({
        data: {
          active: active
        },
        where: {
          id: input.id
        }
      });
    })
});
