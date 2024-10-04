import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import addKarmaPoints from '@/utils/karma/karma-points';
import createNotification from '@/utils/notifications/createNotifications';
import { z } from 'zod';

export const DuplicateIdeasRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        mainIdea: z.array(z.string()),
        id: z.string(),
        createById: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { mainIdea, id } = input;
      const maneged = await ctx.prisma.managedSimilarIdeas.findFirst({
        where: {
          ideaId: id
        }
      });
      if (maneged) {
        await ctx.prisma.managedSimilarIdeas.delete({
          where: {
            id: maneged.id
          }
        });
        await ctx.prisma.idea.update({
          where: {
            id: maneged.ideaId
          },
          data: {
            reportDuplicate: false
          }
        });
      }
      const ideasDuplicateCreationPromises = mainIdea.map((idMain) => {
        return ctx.prisma.$transaction(async (tx) => {
          await tx.ideasDuplicate.create({
            data: {
              mainIdeaId: idMain,
              duplicateIdeaId: id
            }
          });
          await createNotification({
            tx: tx,
            notificationCodes: ['IdeaDuplicate'],
            objectId: id,
            secondObjectId: idMain,
            secondObjectType: 'idea',
            usersID: [input.createById],
            objectType: 'idea'
          });

          // add points to the person who marks the duplicate idea
          await addKarmaPoints(tx, ctx.session.user.id, 'k-idea-mark-duplicate');
          // add points (negative points) to the person who posted the duplicate idea
          await addKarmaPoints(tx, input.createById, 'k-idea-duplicate');
        });
      });

      try {
        const CreateDuplicateIdea = await Promise.all(ideasDuplicateCreationPromises);
        return CreateDuplicateIdea;
      } catch (error) {
        throw new Error('No se pudieron crear las relaciones');
      }
    }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
    return ctx.prisma.ideasDuplicate.delete({ where: { id: input.id } });
  })
});
