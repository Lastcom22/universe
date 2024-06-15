/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import createObjectLog from '@/utils/logs/createObjectLog';
import addKarmaPoints from '@/utils/karma/karma-points';
import createNotification from '@/utils/notifications/createNotifications';
import { env } from '@/env.mjs';

export const commentRouter = createTRPCRouter({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const result = await ctx.prisma.comment.findMany({
      where: {
        active: true
      },
      include: {
        idea: true,
        user: true
      }
    });

    if (isUc3m) {
      result.forEach((comm) => {
        comm.user.name = null;
        comm.user.email = null;
      });
    }
    return result;
  }),

  getAllInAdmin: protectedProcedure
    .input(
      z.object({
        paginationModel: z.object({
          page: z.number().min(0).default(0),
          pageSize: z.number().min(1).max(100).default(25)
        }),
        filterModel: z
          .object({
            logicOperator: z.enum(['and', 'or']).default('and'),
            items: z
              .array(
                z.object({
                  field: z.string(),
                  operator: z.enum([
                    'contains',
                    'is',
                    'not',
                    'equals',
                    'startsWith',
                    'endsWith',
                    'isEmpty',
                    'isNotEmpty',
                    '<',
                    '>',
                    '<=',
                    '>=',
                    '!=',
                    '='
                  ]),
                  value: z.string().optional()
                })
              )
              .optional()
          })
          .optional()
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize } = input.paginationModel;
      const filterItems = input.filterModel?.items || [];
      const logicOperator = input.filterModel?.logicOperator || 'AND';

      const whereConditions = filterItems.map((filter) => {
        if (filter.value) {
          const [field, subfield] = filter.field.split('.') as [string, string | undefined];
          let condition = {};

          switch (filter.operator) {
            case 'contains':
              condition = { contains: filter.value, mode: 'insensitive' };
              break;
            case 'startsWith':
              condition = { startsWith: filter.value, mode: 'insensitive' };
              break;
            case 'endsWith':
              condition = { endsWith: filter.value, mode: 'insensitive' };
              break;
            case 'isEmpty':
              condition = { equals: '' };
              break;
            case 'is':
              condition = filter.value;
              break;
            case 'not':
              condition = { not: filter.value };
              break;
            case 'isNotEmpty':
              condition = { not: '' };
              break;
            case 'equals':
              condition = { equals: filter.value, mode: 'insensitive' };
              break;
            case '<':
              condition = { lt: Number(filter.value) };
              break;
            case '>':
              condition = { gt: Number(filter.value) };
              break;
            case '<=':
              condition = { lte: Number(filter.value) };
              break;
            case '>=':
              condition = { gte: Number(filter.value) };
              break;
            case '!=':
              condition = { not: Number(filter.value) };
              break;
            case '=':
            default:
              condition = { equals: Number(filter.value) };
              break;
          }

          if (subfield) {
            return { [field]: { [subfield]: condition } };
          } else if (field === 'isContribution') {
            const booleanCondition = condition === 'true';
            return { [field]: booleanCondition };
          } else {
            return { [field]: condition };
          }
        }
        return {};
      });

      const finalWhereCondition = {
        active: true,
        type: 'IDEA',
        [logicOperator.toUpperCase()]: whereConditions
      };

      const comments = await ctx.prisma.comment.findMany({
        skip: page * pageSize,
        take: pageSize,
        where: finalWhereCondition,
        include: {
          idea: {
            select: {
              id: true,
              title: true
            }
          },
          user: {
            select: {
              id: true,
              email: true
            }
          }
        }
      });

      const totalComments = await ctx.prisma.comment.count({ where: finalWhereCondition });

      return {
        comments: comments,
        totalComments,
        totalPages: Math.ceil(totalComments / pageSize)
      };
    }),

  getAllCommentsExpert: protectedProcedure.query(async ({ ctx }) => {
    const userIdSession = ctx.session.user.id;

    const userSession = await ctx.prisma.user.findUnique({
      where: {
        id: userIdSession
      },
      include: {
        categories: true,
        contests: true
      }
    });

    if (!userSession) return;

    const result = await ctx.prisma.comment.findMany({
      where: {
        active: true,
        isContribution: false,
        idea: {
          active: true,
          state: 'PUBLISHED',
          OR: [
            {
              AND: [
                {
                  ideaToContest: {
                    none: {}
                  },
                  categoryId: {
                    in: userSession.categories.map((category) => category.id)
                  }
                }
              ]
            },
            {
              ideaToContest: {
                some: {
                  contest: {
                    id: {
                      in: userSession.contests.map((contest) => contest.id)
                    }
                  }
                }
              }
            }
          ]
        }
      },
      include: {
        idea: true
      }
    });
    return result;
  }),

  getAllAnalytics: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.comment.findMany({
        where: {
          active: true,
          type: 'IDEA',
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          createdAt: true,
          isContribution: true,
          accepted: true,
          idea: {
            select: {
              id: true
            }
          },
          user: {
            select: {
              id: true
            }
          }
        }
      });
    }),
  getContributions: protectedProcedure.input(z.object({ ideaId: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const result = await ctx.prisma.comment.findMany({
      where: {
        ideaId: input.ideaId,
        active: true,
        isContribution: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        idea: true,
        user: {
          include: {
            details: true
          }
        }
      }
    });

    if (isUc3m) {
      result.forEach((contri) => {
        contri.user.name = null;
        contri.user.email = null;
        if (contri.user.details) {
          contri.user.details.firstLastName = null;
          contri.user.details.secondLastName = null;
          contri.user.details.firstName = null;
        }
      });
    }

    return result;
  }),

  getCommentsIdea: protectedProcedure
    .input(z.object({ ideaId: z.string(), offset: z.number().optional(), take: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
      const result = await ctx.prisma.$transaction([
        ctx.prisma.comment.findMany({
          where: {
            ideaId: input.ideaId,
            active: true,
            type: 'IDEA',
            isContribution: false
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: input.take ?? 100,
          skip: input.offset ?? 0,
          include: {
            idea: true,
            user: {
              include: {
                details: true
              }
            }
          }
        }),
        ctx.prisma.comment.count({
          where: {
            active: true,
            ideaId: input.ideaId,
            type: 'IDEA',
            isContribution: false
          }
        })
      ]);

      if (isUc3m) {
        result[0].forEach((comm) => {
          comm.user.name = null;
          comm.user.email = null;
          if (comm.user.details) {
            comm.user.details.firstLastName = null;
            comm.user.details.secondLastName = null;
            comm.user.details.firstName = null;
          }
        });
      }

      return result;
    }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const result = await ctx.prisma.comment.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        idea: {
          include: {
            ideaToContest: {
              include: {
                contest: true
              }
            },
            attachments: true,
            status: true,
            category: true,
            authors: true,
            tags: true
          }
        },
        user: true
      }
    });

    if (isUc3m) {
      result.user.name = null;
      result.user.email = null;
      result.idea.authors.forEach((au) => {
        au.name = null;
        au.email = null;
      });
    }

    return result;
  }),

  getCommentsByType: protectedProcedure
    .input(z.object({ type: z.enum(['IDEA', 'GENERAL', 'VIABILITY', 'TECH', 'REVISION']) }))
    .query(async ({ ctx, input }) => {
      const { type } = input;

      const comments = await ctx.prisma.comment.findMany({
        where: {
          type: type
        },
        include: {
          idea: true,
          user: true
        }
      });

      return comments;
    }),

  create: protectedProcedure
    .input(
      z.object({
        body: z.string(),
        isContribution: z.boolean(),
        userId: z.string(),
        ideaId: z.string(),
        type: z.enum(['IDEA', 'GENERAL', 'VIABILITY', 'TECH', 'REVISION'])
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { userId, ideaId, type, ...data } = input;

      if (!['IDEA', 'GENERAL', 'VIABILITY', 'TECH', 'REVISION'].includes(type)) {
        throw new Error('Invalid type value');
      }

      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id: ideaId
          },
          include: {
            status: {
              select: {
                comment: true
              }
            },
            bag: {
              select: {
                blockComments: true
              }
            }
          }
        });

        if ((!idea.status.comment || idea.bag?.blockComments) && type === 'IDEA') return;

        const comment = await tx.comment.create({
          data: {
            ...data,
            type: type,
            user: {
              connect: {
                id: userId
              }
            },
            idea: {
              connect: {
                id: ideaId
              }
            }
          }
        });

        if (!input.isContribution || type === 'IDEA') {
          await tx.ideaToUser.upsert({
            create: {
              userId: userId,
              ideaId: ideaId,
              hasView: true,
              hasLiked: false,
              hasVoted: false,
              comment: true
            },
            update: {
              comment: true
            },
            where: {
              userId_ideaId: { userId, ideaId: ideaId }
            }
          });
        }

        if (idea.createdById !== ctx.session.user.id && type === 'IDEA') {
          await addKarmaPoints(tx, ctx.session.user.id, 'k-comment-idea-user-profile', ideaId);
        }
        await createObjectLog({
          tx: tx,
          oldFields: '',
          newFields: JSON.stringify(comment),
          objectId: comment.id,
          objectType: 'Comment',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));

        if (userId !== idea.createdById && type === 'IDEA') {
          await createNotification({
            tx: tx,
            notificationCodes: [input.isContribution ? 'ReceiveContributionOnIdea' : 'ReceiveCommentOnIdea'],
            objectId: ideaId,
            usersID: [idea.createdById],
            ofUsers: userId,
            objectType: 'idea'
          });
        }

        if (type === 'REVISION') {
          return comment;
        } else {
          const countComment = await tx.idea.update({
            data: {
              totalComments: idea.totalComments + 1
            },
            where: {
              id: ideaId
            }
          });

          return countComment;
        }
      });
    }),
  delete: protectedProcedure
    .input(
      z.object({
        commentId: z.string(),
        ideaId: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { commentId, ideaId } = input;

      return ctx.prisma.$transaction(async (tx) => {
        const idea = await tx.idea.findUniqueOrThrow({
          where: {
            id: ideaId
          }
        });

        const comment = await tx.comment.findUnique({
          where: {
            id: commentId
          }
        });

        if (comment && comment.userId === ctx.session.user.id) {
          await tx.comment.update({
            data: {
              active: false
            },
            where: {
              id: commentId
            }
          });

          await createObjectLog({
            tx: tx,
            oldFields: { id: commentId },
            newFields: { id: 'deleted' },
            objectId: commentId,
            objectType: 'Comment',
            userId: ctx.session.user.id
          }).catch((err) => console.log(err));

          return tx.idea.update({
            data: {
              totalComments: idea.totalComments - 1
            },
            where: {
              id: ideaId
            }
          });
        }
      });
    }),
  ignoreContribution: protectedProcedure
    .input(
      z.object({
        commentId: z.string(),
        commentUserId: z.string(),
        ideaUserId: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { commentId, commentUserId, ideaUserId } = input;

      return ctx.prisma.$transaction(async (tx) => {
        // if the contribution is written by s/else and is my idea
        if (commentUserId !== ideaUserId && ideaUserId === ctx.session.user.id) {
          await addKarmaPoints(tx, ctx.session.user.id, 'k-idea-ignore-other-contribution');
        }

        return ctx.prisma.comment.update({
          data: {
            isContribution: false
          },
          where: {
            id: commentId
          }
        });
      });
    }),
  deleteMass: protectedProcedure
    .input(
      z.object({
        idComments: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idComments } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idComments.map(async (comm) => {
            await tx.comment.update({
              where: {
                id: comm
              },
              data: {
                active: false
              }
            });
          })
        );
      });
    }),
  getCommentsUser: protectedProcedure
    .input(
      z.object({
        take: z.number().optional(),
        skip: z.number().optional(),
        userId: z.string()
      })
    )
    .query(async({ ctx, input }) => {
      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
      const result = await ctx.prisma.comment.findMany({
        take: input?.take ?? 100,
        skip: input?.skip ?? 0,
        where: {
          userId: input.userId,
          active: true,
          isContribution: false,
          type: 'IDEA',
        },
        include: {
          user: true
        }
      });

      const comentsTotal = await ctx.prisma.comment.count({
        where: {
          userId: input.userId,
          active: true,
          isContribution: false,
          type: 'IDEA',
        }
      })

      if (isUc3m) {
        result.forEach((comm) => {
          comm.user.name = null;
          comm.user.email = null;
        });
      }

      return {
        comments: result,
        totalComments: comentsTotal
      };
    })
});
