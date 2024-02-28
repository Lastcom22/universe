import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import createNotification from '@/utils/notifications/createNotifications';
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
      const IdeaA = await ctx.prisma.idea.findFirst({
        where: {
          id: id
        }
      });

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
      const relationshipCreationPromises = ideaBId.map(async (idB) => {
        const IdeaB = await ctx.prisma.idea.findFirst({
          where: {
            id: idB
          }
        });
        return ctx.prisma.$transaction(async (tx) => {
          await ctx.prisma.similarityRelationship.create({
            data: {
              ideaAId: id,
              ideaBId: idB
            }
          });
          if (IdeaA) {
            await createNotification({
              tx: tx,
              usersID: [IdeaA?.createdById],
              notificationCodes: ['RelatedIdea'],
              objectType: 'idea',
              objectId: id,
              secondObjectId: idB,
              secondObjectType: 'idea'
            });
          }
          if (IdeaB) {
            await createNotification({
              tx: tx,
              usersID: [IdeaB?.createdById],
              notificationCodes: ['RelatedIdea'],
              objectType: 'idea',
              objectId: idB,
              secondObjectId: id,
              secondObjectType: 'idea'
            });
          }
        });
      });

      try {
        const createdRelationships = await Promise.all(relationshipCreationPromises);
        return createdRelationships;
      } catch (error) {
        throw new Error('No se pudieron crear las relaciones');
      }
    }),
  getRelationWithIdea: publicProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(({ ctx, input }) => {
      const { id } = input;

      return ctx.prisma.similarityRelationship.findMany({
        where: {
          OR: [{ ideaAId: id }, { ideaBId: id }]
        },
        include: {
          ideaA: {
            include: {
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
                  contest: {
                    include:{
                      contestInfo: true
                    }
                  }
                }
              },
              createdBy: {
                include: {
                  details: true
                }
              },
              authors: {
                include: {
                  details: true
                }
              },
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
            include: {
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
                  contest: {
                    include:{
                      contestInfo: true
                    }
                  }
                }
              },
              createdBy: {
                include: {
                  details: true
                }
              },
              authors: {
                include: {
                  details: true
                }
              },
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
          }
        }
      });
    }),
  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
    return ctx.prisma.similarityRelationship.delete({ where: { id: input.id } });
  })
});
