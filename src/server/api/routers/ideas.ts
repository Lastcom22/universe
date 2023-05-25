import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { IdeaState } from '@prisma/client';

const zDatesFilter = {
  startDate: z
    .object({
      lte: z.date().optional(),
      gte: z.date().optional()
    })
    .optional(),
  endDate: z
    .object({
      lte: z.date().optional(),
      gte: z.date().optional()
    })
    .optional()
};

export const ideasRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          filters: z
            .object({
              AND: z.array(
                z.object({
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
                          .optional(),
                        ...zDatesFilter,
                      })
                    )
                    .optional(),
                  statusId: z.string().optional()
                })
              )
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
          // TODO revision con Carlos
          //where: input?.filters ?? undefined,
          orderBy: input?.sort ?? undefined,
          include: {
            category: true,
            status: true,
            comments: true,
            userInteractions: true,
            createdBy: true,
            authors: true,
            tags: true
          }
        }),
        ctx.prisma.idea.count({
          //where: input?.filters ?? undefined
        })
      ]);
    }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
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
        tags: true
      }
    });
  }),
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        description: z.string(),
        categoryId: z.string(),
        languageId: z.string(),
        tags: z.array(z.string()),
        authors: z.array(z.string()),
        state: z.enum([IdeaState.DRAFT, IdeaState.PUBLISHED, IdeaState.DELETED]),
        image: z.string().optional(),
        roomId: z.string().optional(),
        attachments: z.array(z.string()).optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { categoryId, roomId, languageId, tags, authors, ...data } = input;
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
          connect: [...authors.map(
            (a) => {
              return { id: a };
            },
          ), { id: ctx.session.user.id }]
        }
      };

      const ideaWithRoom = roomId ? {
        ...idea, 
        Room: {
          connect: {
            id: roomId
          }
        }
      } : idea

      return ctx.prisma.idea.create({
        data: ideaWithRoom
      });
    }),
  updateWithContribution: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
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
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, categoryId, languageId, contributionId, ...data } = input;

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
          disconnect: data.listToDeleteTags?.map((t) => { return { name: t } }),
        },
        authors: {
          connectOrCreate: data.listToAddAuthors.map((a) => {
            return {
              where: { id: a },
              create: { id: a }
            };
          }),
          disconnect: data.listToDeleteAuthors?.map((a) => { return { id: a } })
        }
      };

      await ctx.prisma.idea.update({
        data: {
          title: data.title,
          description: data.description,
          categoryId: categoryId,
          languageId: languageId,
          state: data.state,
          image: data.image,
          attachments: data.attachments,
          tags: idea.tags,
          authors: idea.authors
        },
        where: {
          id: id
        }
      });

      return ctx.prisma.comment.update({
        data: {
          accepted: true
        },
        where: {
          id: contributionId
        }
      })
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
