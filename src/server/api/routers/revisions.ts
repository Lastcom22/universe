import { z } from 'zod';
import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { ExpertFormType } from '@prisma/client';
import createIdeaLog from '@/utils/logs/createIdeaLog';

export const revisionRouter = createTRPCRouter({
  getViabilityForm: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.expertForm.findFirst({
      where: {
        type: ExpertFormType.VIABILITY,
        active: true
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
    return ctx.prisma.expertForm.findFirst({      
      where: {
        type: ExpertFormType.TECH,
        active: true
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
  createQuestion: protectedProcedureAdmin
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
          weight: input.weight,
          formId: input.formId
        }
      });
    }),
    updateQuestion: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        weight: z.number()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormQuestion.update({
        where: {
           id: input.id
        },
        data: {
          name: input.name,
          weight: input.weight
        }
      });
    }),
  createField: protectedProcedureAdmin
    .input(
      z.object({
        questionId: z.string(),
        name: z.string(),
        weight: z.number()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormField.create({
        data: {
          name: input.name,
          weight: input.weight,
          questionId: input.questionId
        }
      });
    }),
  activateForm: protectedProcedureAdmin
    .input(z.object({id:z.string(), active: z.boolean().optional()}))
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertForm.update({
        data: {
          active: input.active ?? true
        },
        where: {
          id: input.id
        }
      })
    }),
    submitReview: protectedProcedure
    .input(z.array(z.object({
      formId: z.string(),
      type: z.string(),
      commentId: z.string().optional(),
      ideaId: z.string(),
      userId: z.string(),
      expertFieldId: z.string()
    })))
    .mutation(async ({ ctx, input }) => {
      if (input.length < 1) return;
  
      const formId = input[0]?.formId;
      const ideaId = input[0]?.ideaId;
      const userIds = input.reduce((acc, inpt) => ({ ...acc, [inpt.userId]: inpt.userId }), {} as { [key: string]: string });
  
      // Primera transacción para eliminar los datos existentes
      await ctx.prisma.$transaction(async (tx) => {
        const deletionQueries = Object.keys(userIds).map((uid) =>
        tx.expertAnswer.deleteMany({
            where: {
              userId: uid,
              formId: formId,
              ideaId: ideaId
            }
          })
        );
  
        await Promise.all(deletionQueries);
      });
  
      // Segunda transacción para crear los nuevos datos después de eliminar los existentes
      await ctx.prisma.$transaction(async (tx) => {
        const creationQueries = input.map((review) =>
          ctx.prisma.expertAnswer.create({
            data: {
              formId: review.formId,
              type: review.type as ExpertFormType,
              ideaId: review.ideaId,
              commentId: review.commentId,
              userId: review.userId,
              expertFieldId: review.expertFieldId
            }
          })
        );
  
        await Promise.all(creationQueries);
  
        // Crear idea log después de las operaciones
        await createIdeaLog({
          tx: tx,
          oldFields: 'Deleted previous records',
          newFields: JSON.stringify(creationQueries),
          ideaId: ideaId ?? '',
          userId: ctx.session.user.id
        });
      });
    }),  
    deleteField: protectedProcedureAdmin
    .input(z.string())
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormField.delete({
        where: {
          id: input
        }
      })
    }),
    deleteQuestion: protectedProcedureAdmin
    .input(z.string())
    .mutation(({ ctx, input }) => {
      return ctx.prisma.expertFormQuestion.delete({
        where: {
          id: input
        }
      })
    }),
});
