import { z } from 'zod';
import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin, publicProcedure } from '../trpc';
import { ExtraFieldType } from '@prisma/client';

export const userExtraFieldRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.userExtraField.findMany({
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
      return ctx.prisma.userExtraField.findUniqueOrThrow({
        where: { id: input.id }
      });
    }),
  create: protectedProcedureAdmin
    .input(
      z.object({
        title: z.string(),
        options: z.string().optional(),
        description: z.string(),
        placeholder: z.string(),
        class: z.string().optional(),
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
      return ctx.prisma.userExtraField.create({ data: input });
    }),
  edit: protectedProcedureAdmin
    .input(
      z.object({
        title: z.string(),
        options: z.string().optional(),
        placeholder: z.string(),
        class: z.string().optional(),
        hide: z.boolean(),
        identification: z.string(),
        position: z.number(),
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
      return ctx.prisma.userExtraField.update({
        where: { id: id },
        data: data
      });
    }),
  delete: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.userExtraField.delete({
        where: { id: input.id }
      });
    })
});
