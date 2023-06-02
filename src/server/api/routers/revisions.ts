import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { ExpertFormType } from '@prisma/client';

export const revisionRouter = createTRPCRouter({
  getViabilityForm: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.expertForm.findUniqueOrThrow({
      where: {
        type: ExpertFormType.VIABILITY
      },
      include: {
        questions: {
          include: {
            fields: true
          }
        }
      }
    });
  }),
  getTechForm: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.expertForm.findUniqueOrThrow({
      where: {
        type: ExpertFormType.TECH
      },
      include: {
        questions: {
          include: {
            fields: true
          }
        }
      }
    });
  }),
  createQuestion: protectedProcedure
    .input(
      z.object({
        formId: z.string(),
        name: z.string(),
        weight: z.number()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormQuestion.create({
        data: {
          name: input.name,
          ...(input.weight ? { weight: input.weight } : {}),
          formId: input.formId
        }
      });
    })
});
