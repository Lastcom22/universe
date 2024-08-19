import { env } from '@/env.mjs';
import {
  createTRPCRouter,
  protectedOrPublicProcedure,
  protectedProcedure
} from '@/server/api/trpc';
import { nullifyPassword } from '@/utils/excludePassword';
import createNotification from '@/utils/notifications/createNotifications';
import { RoleName } from '@prisma/client';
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
  getRelationWithIdea: protectedOrPublicProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .query(async ({ ctx, input }) => {
      const { id } = input;

      const userData =
        ctx.session && ctx.session.user
          ? await ctx.prisma.user.findFirst({
              where: {
                id: ctx.session.user.id
              },
              include: {
                contests: true
              }
            })
          : undefined;

      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
      const userAdmin = ctx.session?.user?.role?.name === RoleName.ADMIN;
      const result = await ctx.prisma.similarityRelationship.findMany({
        where: {
          ideaA: {
            active: true,
            state: 'PUBLISHED'
          },
          ideaB: {
            active: true,
            state: 'PUBLISHED'
          },
          AND: [
            {
              OR: [{ ideaAId: id }, { ideaBId: id }]
            },
            {
              ideaA: { roomId: null }
            },
            {
              OR: [{ ideaA: { bagId: null } }, { ideaA: { bag: { ideavisible: true } } }]
            },
            {
              ideaB: { roomId: null }
            },
            {
              OR: [{ ideaB: { bagId: null } }, { ideaB: { bag: { ideavisible: true } } }]
            },
            ...(!userAdmin
              ? [
                  {
                    OR: [
                      { ideaA: { ideaToContest: { every: { contest: { privateIdeation: false } } } } },
                      { ideaB: { ideaToContest: { every: { contest: { privateIdeation: false } } } } },
                      ...(ctx.session.user ? [{ ideaA: { authors: { some: { id: userData?.id } } } }] : []),
                      ...(ctx.session.user ? [{ ideaB: { authors: { some: { id: userData?.id } } } }] : []),
                      ...(ctx.session.user
                        ? [
                            {
                              ideaA: {
                                ideaToContest: {
                                  some: { contestId: { in: userData?.contests.map((contest) => contest.id) } }
                                }
                              }
                            },
                            {
                              ideaB: {
                                ideaToContest: {
                                  some: { contestId: { in: userData?.contests.map((contest) => contest.id) } }
                                }
                              }
                            }
                          ]
                        : [])
                    ]
                  },
                  {
                    OR: [
                      { ideaA: { status: { hideIdeas: false } } },
                      { ideaB: { status: { hideIdeas: false } } },
                      ...(ctx.session.user ? [{ ideaA: { authors: { some: { id: userData?.id } } } }] : []),
                      ...(ctx.session.user ? [{ ideaB: { authors: { some: { id: userData?.id } } } }] : [])
                    ]
                  }
                ]
              : [])
          ]
        },
        include: {
          ideaA: {
            include: {
              category: true,
              attachments: true,
              status: true,
              bag: true,
              tag: true,
              comments: {
                where: {
                  active: true
                }
              },
              userInteractions: {
                where: {
                  userId: ctx.session.user?.id ?? ''
                }
              },
              valueExtraField: {
                include: {
                  ideaExtraField: true
                }
              },
              ideaToContest: {
                include: {
                  contest: {
                    include: {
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
              }
            }
          },
          ideaB: {
            include: {
              category: true,
              attachments: true,
              bag: true,
              tag: true,
              status: true,
              comments: {
                where: {
                  active: true
                }
              },
              userInteractions: {
                where: {
                  userId: ctx.session.user?.id ?? ''
                }
              },
              valueExtraField: {
                include: {
                  ideaExtraField: true
                }
              },
              ideaToContest: {
                include: {
                  contest: {
                    include: {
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
              }
            }
          }
        }
      });

      if (isUc3m) {
        result.forEach((idea) => {
          idea.ideaA.createdBy.name = null;
          idea.ideaA.createdBy.email = null;
          if (idea.ideaA.createdBy.details) {
            idea.ideaA.createdBy.details.firstLastName = null;
            idea.ideaA.createdBy.details.secondLastName = null;
            idea.ideaA.createdBy.details.firstName = null;
          }
          idea.ideaA.authors.forEach((au) => {
            au.email = null;
            au.name = null;
            if (au.details) {
              au.details.firstLastName = null;
              au.details.firstName = null;
              au.details.secondLastName = null;
            }
          });
          idea.ideaA.lifeCycleHistoric.forEach((lifeH) => {
            lifeH.user.name = null;
            lifeH.user.email = null;
          });

          idea.ideaB.createdBy.name = null;
          idea.ideaB.createdBy.email = null;
          if (idea.ideaB.createdBy.details) {
            idea.ideaB.createdBy.details.firstLastName = null;
            idea.ideaB.createdBy.details.secondLastName = null;
            idea.ideaB.createdBy.details.firstName = null;
          }
          idea.ideaB.authors.forEach((au) => {
            au.email = null;
            au.name = null;
            if (au.details) {
              au.details.firstLastName = null;
              au.details.firstName = null;
              au.details.secondLastName = null;
            }
          });
          idea.ideaB.lifeCycleHistoric.forEach((lifeH) => {
            lifeH.user.name = null;
            lifeH.user.email = null;
          });
        });
      }

      result.forEach((idea) => {
        idea.ideaA.createdBy = nullifyPassword(idea.ideaA.createdBy);
        idea.ideaA.authors.forEach((au) => {
          nullifyPassword(au);
        });
        idea.ideaA.lifeCycleHistoric.forEach((lifeH) => {
          lifeH.user = nullifyPassword(lifeH.user);
        });

        idea.ideaB.createdBy = nullifyPassword(idea.ideaB.createdBy);
        idea.ideaB.authors.forEach((au) => {
          nullifyPassword(au);
        });
        idea.ideaB.lifeCycleHistoric.forEach((lifeH) => {
          lifeH.user = nullifyPassword(lifeH.user);
        });
      });

      return result;
    }),
  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
    return ctx.prisma.similarityRelationship.delete({ where: { id: input.id } });
  })
});
