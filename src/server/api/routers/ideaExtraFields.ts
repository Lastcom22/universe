import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../trpc';
import { ExtraFieldType } from '@prisma/client';

export const ideaExtraFieldRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaExtraField.findMany({
      orderBy: {
        position: 'asc'
      }
    });
  }),
  get: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.ideaExtraField.findUniqueOrThrow({
        where: { id: input.id }
      });
    }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        options: z.string().optional(),
        description: z.string(),
        class: z.string().optional(),
        placeholder: z.string(),
        position: z.number(),
        identification: z.string(),
        required: z.boolean(),
        hide: z.boolean(),
        type: z.enum([
          ExtraFieldType.AUTOCOMPLETE,
          ExtraFieldType.BOOLEAN,
          ExtraFieldType.LONGTEXT,
          ExtraFieldType.DATE,
          ExtraFieldType.NUMBER,
          ExtraFieldType.NUMBER,
          ExtraFieldType.STRING,
          ExtraFieldType.TIME,
          ExtraFieldType.HIDDEN,
          ExtraFieldType.LONGTEXT,
          ExtraFieldType.DATE,
          ExtraFieldType.RADIO,
          ExtraFieldType.CHECK
        ])
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.ideaExtraField.create({ data: input });
    }),
  edit: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        options: z.string().optional(),
        description: z.string(),
        placeholder: z.string(),
        position: z.number(),
        class: z.string().optional(),
        hide: z.boolean(),
        identification: z.string(),
        required: z.boolean(),
        type: z.enum([
            ExtraFieldType.AUTOCOMPLETE,
            ExtraFieldType.BOOLEAN,
            ExtraFieldType.LONGTEXT,
            ExtraFieldType.DATE,
            ExtraFieldType.NUMBER,
            ExtraFieldType.NUMBER,
            ExtraFieldType.STRING,
            ExtraFieldType.TIME,
            ExtraFieldType.HIDDEN,
            ExtraFieldType.LONGTEXT,
            ExtraFieldType.DATE,
            ExtraFieldType.RADIO,
            ExtraFieldType.CHECK
        ]),
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.ideaExtraField.update({
        where: { id: id },
        data: data
      });
    }),
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.ideaExtraField.delete({
        where: { id: input.id }
      });
    })
});
