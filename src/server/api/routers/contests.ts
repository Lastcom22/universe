import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { ContestVisibility } from '@prisma/client';

const zDatesFilter = {
  startDate: z
    .object({
      lte: z.date().optional(),
      gte: z.date().optional()
    })
    .optional(),
  endDate: z
    .object({
      lte: z.date().optional(),
      gte: z.date().optional()
    })
    .optional()
};

export const contestRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          filters: z
            .object({
              OR: z
                .array(
                  z.object({
                    ...zDatesFilter,
                    AND: z.array(z.object(zDatesFilter)).optional()
                  })
                )
                .optional()
            })
            .optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.contest.findMany({ 
          where: input?.filters, 
          include: { 
            ideas: {
              include: {
                idea: {
                  include: {
                    authors: true,
                    createdBy: true,
                    comments: true,
                    category: true,
                    status: true,
                    tags: true,
                    userInteractions: true
                  }
                }
              }
            },
            room: true,
            categories: true
          } });
    }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.contest.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        categories: true,
        ideas: {
          include: {
            idea: {
              include: {
                authors: true,
                createdBy: true,
                comments: true,
                category: true,
                status: true,
                tags: true,
                userInteractions: true,   
              }
            }
          }
        },
        room: true
      }
    });
  }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        description: z.string(),
        additionalInformation: z.string().optional(),
        privateIdeation: z.boolean(),
        image: z.string().optional(),
        legalBases: z.string().optional(),
        roomId: z.string().optional(),
        categories: z.array(z.string()),
        visibility: z.enum([ContestVisibility.PUBLIC, ContestVisibility.PRIVATE]).optional(),
        startDate: z.date(),
        voteDate: z.date().optional(),
        deliberationDate: z.date().optional(),
        endDate: z.date()
      })
    )
    .mutation(({ ctx, input }) => {
      const { roomId, categories, ...data } = input;

      const contest = {
        ...data,
        categories: {
          connect: categories.map((c) => ({ id: c }))
        }
      };

      const contestWithRoom =
        roomId !== undefined && roomId !== ""
          ? {
              ...contest,
              room: {
                connect: {
                  id: roomId
                }
              }
            }
          : contest;

      return ctx.prisma.contest.create({ data: contestWithRoom });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        additionalInformation: z.string().optional(),
        privateIdeation: z.boolean().optional(),
        image: z.string().optional().optional(),
        legalBases: z.string().optional(),
        roomId: z.string().optional(),
        categories: z.array(z.string()).optional(),
        visibility: z.enum([ContestVisibility.PUBLIC, ContestVisibility.PRIVATE]).optional(),
        startDate: z.date().optional(),
        voteDate: z.date().optional(),
        deliberationDate: z.date().optional(),
        endDate: z.date().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, roomId, categories, ...data } = input;

      const contest = {
        ...data,
        room: {
          connect: {
            id: roomId
          }
        },
        categories: {
          connect: categories?.map((c) => ({ id: c }))
        }
      };

      return ctx.prisma.contest.update({ data: contest, where: { id: id } });
    }),
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.contest.delete({ where: { id: input.id } });
    })
});
