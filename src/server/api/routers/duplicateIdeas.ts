import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const DuplicateIdeasRouter = createTRPCRouter({
  create: protectedProcedure
  .input(
    z.object({
      mainIdea: z.array(z.string()),
      id: z.string()
    })
  )
  .mutation(async ({ ctx, input }) => {
    const { mainIdea, id } = input;
    const maneged = await ctx.prisma.managedSimilarIdeas.findFirst({
      where:{
        ideaId: id
      }
    })
    if (maneged){
      await ctx.prisma.managedSimilarIdeas.delete({
        where: {
          id: maneged.id
        }
      })
      await ctx.prisma.idea.update({
        where: {
          id: maneged.ideaId
        },
        data: {
          reportDuplicate: false
        }
      })
    }
    const ideasDuplicateCreationPromises = mainIdea.map((idMain) => {
      return ctx.prisma.ideasDuplicate.create({
        data: {
          mainIdeaId: idMain,
          duplicateIdeaId: id
        }
      });
    });

    try {
      const CreateDuplicateIdea = await Promise.all(ideasDuplicateCreationPromises);
      return CreateDuplicateIdea;
    } catch (error) {
      throw new Error("No se pudieron crear las relaciones");
    }
  }),
 
  delete: protectedProcedure.input(z.object({id: z.string()})).mutation(({ctx, input}) => {return ctx.prisma.ideasDuplicate.delete({where: {id: input.id}})})
});
