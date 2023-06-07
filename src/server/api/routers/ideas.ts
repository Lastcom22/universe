/* eslint-disable @typescript-eslint/no-floating-promises */
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import addKarmaPoints from '@/utils/karma/karma-points';
import { IdeaState } from '@prisma/client';
import createIdeaLog from '@/utils/logs/createIdeaLog';

export const ideasRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          filters: z
            .object({
              id: z.union([z.string(), z.object({ in: z.array(z.string()) })]).optional(),
              AND: z.array(
                z.object({
                  ideaInfo: z
                    .object({
                      some: z.object({
                        OR: z
                          .array(
                            z.object({
                              title: z
                                .object({
                                  contains: z.string().optional()
                                })
                                .optional(),
                              description: z
                                .object({
                                  contains: z.string().optional()
                                })
                                .optional()
                            })
                          )
                          .optional()
                      })
                    })
                    .optional(),
                  statusId: z.string().optional()
                })
              ).optional()
            })
            .optional(),
          sort: z
            .object({
              totalComments: z.enum(['asc', 'desc']).optional(),
              totalViews: z.enum(['asc', 'desc']).optional(),
              createdAt: z.enum(['asc', 'desc']).optional()
            })
            .optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.$transaction([
        ctx.prisma.idea.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          orderBy: input?.sort ?? undefined,
          where: input?.filters ?? undefined,
          include: {
            category: true,
            status: true,
            comments: true,
            userInteractions: true,
            createdBy: true,
            authors: true,
            tags: true,
            ideaInfo: {
              include: {
                language: true
              }
            }
          }
        }),
        ctx.prisma.idea.count({
          where: input?.filters ?? undefined
        })
      ]);
    }),
  getIdeaWithRevisions: protectedProcedure.input(z.object({ id: z.string().optional() })).query(({ ctx, input }) => {
    if (!input.id) return null
    return ctx.prisma.idea.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        category: true,
        status: true,
        comments: true,
        userInteractions: true,
        createdBy: true,
        authors: true,
        tags: true,
        ideaInfo: {
          include: {
            language: true
          }
        },
        revisions: {
          include: {
            expertField: {
              include: {
                questions: {
                  include: {
                    form: {
                      include: {
                        questions: {
                          include: {
                            fields: true
                          }
                        }
                      }
                    }
                  }
                }
              },
            },
            user: true
          }
        }
      }
    });
  }),
  get: protectedProcedure.input(z.object({ id: z.string().optional() })).query(({ ctx, input }) => {
    if (!input.id) return null
    return ctx.prisma.idea.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        category: true,
        status: true,
        comments: true,
        userInteractions: true,
        createdBy: true,
        authors: true,
        tags: true,
        ideaInfo: true,
      }
    });
  }),
  create: protectedProcedure
    .input(
      z.object({
        categoryId: z.string(),
        languageId: z.string(),
        tags: z.array(z.string()),
        authors: z.array(z.string()),
        state: z.enum([IdeaState.DRAFT, IdeaState.PUBLISHED, IdeaState.DELETED]),
        image: z.string().optional(),
        roomId: z.string().optional(),
        attachments: z.array(z.string()).optional(),
        listExtraFields: z.array(
          z.object({
            ideaExtraFieldId: z.string(),
            value: z.string(),
          })
        ),
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              title: z.string().optional(),
              description: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { categoryId, roomId, listExtraFields, languageId, tags, authors, languagesInfo, ...data } = input;
      const initialStatus = await ctx.prisma.lifeCycle.findFirst({
        where: {
          order: 0
        }
      });

      if (!initialStatus) {
        throw new Error('No initial status found');
      }

      const idea = {
        ...data,
        createdBy: {
          connect: {
            id: ctx.session.user.id
          }
        },
        updatedBy: {
          connect: {
            id: ctx.session.user.id
          }
        },
        category: {
          connect: {
            id: categoryId
          }
        },
        status: {
          connect: {
            id: initialStatus.id
          }
        },
        language: {
          connect: {
            id: languageId
          }
        },
        tags: {
          connectOrCreate: tags.map((t) => {
            return {
              where: { name: t },
              create: { name: t }
            };
          })
        },
        authors: {
          connect: [
            ...authors.map((a) => {
              return { id: a };
            }),
            { id: ctx.session.user.id }
          ]
        },
        ideaInfo: {
          createMany: {
            data: languagesInfo.map((lang) => {
              return { languageId: lang.languageId, title: lang.info.title || '', description: lang.info.description || '' };
            })
          }
        }
      };

      const ideaWithRoom = roomId
        ? {
          ...idea,
          Room: {
            connect: {
              id: roomId
            }
          }
        }
        : idea;
      return ctx.prisma.$transaction(async (tx) => {
        const ideaCreated = await tx.idea.create({
          data: { ...ideaWithRoom }
        });
        await addKarmaPoints(tx, ctx.session.user.id, 'k-create-idea')
        await createIdeaLog({ tx: tx, oldFields: '', newFields: JSON.stringify(ideaCreated), ideaId: ideaCreated.id, userId: ctx.session.user.id });
        await tx.valueExtraField.createMany({
          data: listExtraFields.map((data) => {
            return {
              ideaExtraFieldId: data.ideaExtraFieldId,
              ideaId: ideaCreated.id,
              value: data.value
            } 
          })})
        return ideaCreated;
      });
    }),
  updateWithContribution: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        categoryId: z.string(),
        languageId: z.string(),
        tags: z.array(z.string()),
        authors: z.array(z.string()),
        state: z.enum([IdeaState.DRAFT, IdeaState.PUBLISHED, IdeaState.DELETED]),
        image: z.string().optional(),
        attachments: z.array(z.string()).optional(),
        contributionId: z.string(),
        listToDeleteTags: z.array(z.string()),
        listToAddTags: z.array(z.string()),
        listToDeleteAuthors: z.array(z.string()),
        listToAddAuthors: z.array(z.string()),
        listExtraFields: z.array(
          z.object({
            ideaId: z.string(),
            ideaExtraFieldId: z.string(),
            value: z.string(),
            id: z.string().optional(),
          })
        ).optional(),
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              title: z.string().optional(),
              description: z.string().optional()
            })
          })
        ),
        fromContribution: z.boolean()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, categoryId, languageId, listExtraFields, contributionId, languagesInfo, fromContribution, ...data } = input;
      const idea = {
        ...data,
        createdBy: {
          connect: {
            id: ctx.session.user.id
          }
        },
        updatedBy: {
          connect: {
            id: ctx.session.user.id
          }
        },
        category: {
          connect: {
            id: categoryId
          }
        },
        language: {
          connect: {
            id: languageId
          }
        },
        tags: {
          connectOrCreate: data.listToAddTags.map((t) => {
            return {
              where: { name: t },
              create: { name: t }
            };
          }),
          disconnect: data.listToDeleteTags?.map((t) => {
            return { name: t };
          })
        },
        authors: {
          connectOrCreate: data.listToAddAuthors.map((a) => {
            return {
              where: { id: a },
              create: { id: a }
            };
          }),
          disconnect: data.listToDeleteAuthors?.map((a) => {
            return { id: a };
          })
        }
      };

      return ctx.prisma.$transaction(async (tx) => {
        const oldIdea = await tx.idea.findUnique({ where: { id: id } });

        //There is no upsertMany so we have to delete all of them and createMany
        await tx.ideaToLanguage.deleteMany({ where: { ideaId: id } });
        listExtraFields?.map(async (data) => {
          await tx.valueExtraField.upsert({
              where: (data.id ? { id: data.id } : { id: ''}),
              update: {
                  ideaExtraField: {
                      connect: { id: data.ideaExtraFieldId }
                  },
                  idea: {
                      connect: { id: data.ideaId }
                  },
                  value: data.value
              },
              create: {
                  ideaExtraField: {
                      connect: { id: data.ideaExtraFieldId }
                  },
                  idea: {
                      connect: { id: data.ideaId }
                  },
                  value: data.value
              }
          })
      })

        const ideaUpdated = await tx.idea.update({
          data: {
            categoryId: categoryId,
            languageId: languageId,
            state: data.state,
            image: data.image,
            attachments: data.attachments,
            tags: idea.tags,
            authors: idea.authors,
            ideaInfo: {
              createMany: {
                data: languagesInfo.map((lang) => {
                  return { languageId: lang.languageId, title: lang.info.title || '', description: lang.info.description || '' };
                })
              }
            }
          },
          where: {
            id: id
          }
        });

        let returnValue
        if (fromContribution) {
          returnValue = tx.comment.update({
            data: {
              accepted: true
            },
            where: {
              id: contributionId
            }
          });
        }

        returnValue = createIdeaLog({
          tx: tx,
          oldFields: JSON.stringify(oldIdea),
          newFields: JSON.stringify(ideaUpdated),
          ideaId: id,
          userId: ctx.session.user.id
        });

        return returnValue;
      });
    }),
  increaseViews: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        userId: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, userId } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id
          }
        });

        await tx.ideaToUser.upsert({
          create: {
            userId: userId,
            ideaId: id,
            hasView: true,
            hasLiked: false
          },
          update: {
            hasView: true
          },
          where: {
            userId_ideaId: { userId, ideaId: id }
          }
        });

        return tx.idea.update({
          data: {
            totalViews: idea.totalViews + 1
          },
          where: {
            id
          }
        });
      });
    })
});
