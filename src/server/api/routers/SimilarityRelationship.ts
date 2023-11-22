import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const SimilarityRelationshipRouter = createTRPCRouter({
  create: protectedProcedure
  .input(
    z.object({
      ideaBId: z.array(z.string()),
      id: z.string()
    })
  )
  .mutation(async ({ ctx, input }) => {
    const { ideaBId, id } = input;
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
    const relationshipCreationPromises = ideaBId.map((idB) => {
      return ctx.prisma.similarityRelationship.create({
        data: {
          ideaAId: id,
          ideaBId: idB
        }
      });
    });

    try {
      const createdRelationships = await Promise.all(relationshipCreationPromises);
      return createdRelationships;
    } catch (error) {
      throw new Error("No se pudieron crear las relaciones");
    }
  }),
  getRelationWithIdea: protectedProcedure
  .input(
    z.object({
      id: z.string()
    })
  )
  .query( ({ ctx, input }) => {
    const { id } = input;

   return ctx.prisma.similarityRelationship.findMany({
      where: {
        OR: [
          { ideaAId: id },
          { ideaBId: id }
        ]
      },
      include: {
        ideaA: {
          include:{
            category: true,
            attachments: true,
            status: true,
            comments: {
              where: {
                active: true
              }
            },
            userInteractions: true,
            valueExtraField: {
              include: {
                ideaExtraField: true
              }
            },
            ideaToContest: {
              include: {
                contest: true
              }
            },
            createdBy: true,
            authors: true,
            tags: true,
            lifeCycleHistoric: {
              include: {
                user: true,
                status: true
              }
            },
            ideaInfo: {
              include: {
                language: true
              }
            }
          }
        },
        ideaB: {
          include:{
            category: true,
            attachments: true,
            status: true,
            comments: {
              where: {
                active: true
              }
            },
            userInteractions: true,
            valueExtraField: {
              include: {
                ideaExtraField: true
              }
            },
            ideaToContest: {
              include: {
                contest: true
              }
            },
            createdBy: true,
            authors: true,
            tags: true,
            lifeCycleHistoric: {
              include: {
                user: true,
                status: true
              }
            },
            ideaInfo: {
              include: {
                language: true
              }
            }
          }
        },

      }

    });

  }),
  delete: protectedProcedure.input(z.object({id: z.string()})).mutation(({ctx, input}) => {return ctx.prisma.similarityRelationship.delete({where: {id: input.id}})})
});
