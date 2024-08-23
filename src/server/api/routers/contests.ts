import { z } from 'zod';
import { createTRPCRouter, protectedOrPublicProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { ContestVisibility, RoleName } from '@prisma/client';
import createObjectLog from '@/utils/logs/createObjectLog';
import createNotification from '@/utils/notifications/createNotifications';
import { isFuture } from 'date-fns';
import { env } from '@/env.mjs';
import { nullifyPassword } from '@/utils/excludePassword';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

const zDatesFilter = {
  startDate: z
    .object({
      lte: z.date().optional(),
      gte: z.date().optional()
    })
    .optional(),
  id: z.string().optional(),
  endDate: z
    .object({
      lte: z.date().optional(),
      gte: z.date().optional()
    })
    .optional()
};

export const contestRouter = createTRPCRouter({
  getAllMass: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.contest.findMany({
      where: {
        active: true
      },
      select: {
        id: true,
        contestInfo: true
      }
    });
  }),
  checkActiveContests: protectedOrPublicProcedure.query(async ({ ctx }) => {
    const today = new Date();
    const userId = ctx.session?.user?.id;

    const roomCondition = userId ? { OR: [{ room: { is: null } }, { room: { users: { some: { id: userId } } } }] } : { room: { is: null } };

    const activeContest = await ctx.prisma.contest.findFirst({
      where: {
        startDate: {
          lte: today
        },
        OR: [{ endDate: { gte: today } }, { voteDate: { gte: today } }, { deliberationDate: { gte: today } }],
        active: true,
        visibility: 'PUBLIC',
        AND: [{ ...roomCondition }]
      },
      select: {
        id: true
      }
    });

    return activeContest !== null;
  }),
  getAll: protectedOrPublicProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          filters: z
            .object({
              OR: z
                .array(
                  z.object({
                    ...zDatesFilter,
                    AND: z.array(z.object(zDatesFilter)).optional()
                  })
                )
                .optional()
            })
            .optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

      const require_login = settings?.login.require_login === 'true';
      if (!ctx?.session.user && require_login && !input?.filters?.OR) throw new Error('unauthorized');

      const userAdmin = ctx.session?.user?.role?.name === RoleName.ADMIN;
      const userMe = ctx.session?.user?.id
        ? await ctx.prisma.user.findFirst({
            where: {
              id: ctx.session?.user.id
            },
            include: {
              rooms: {
                select: {
                  id: true
                }
              }
            }
          })
        : undefined;

      const additionalWhereConditions = [];

      if (!userAdmin) {
        additionalWhereConditions.push({
          AND: [
            { visibility: 'PUBLIC' as const },
            {
              OR: [
                {
                  room: {
                    id: {
                      in: userMe?.rooms.map((room) => room.id)
                    }
                  }
                },
                { room: { is: null } }
              ]
            }
          ]
        });
      }

      const result = await ctx.prisma.contest.findMany({
        where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true }, ...additionalWhereConditions] },
        orderBy: { startDate: 'desc' },
        take: input?.take ?? 1000,
        skip: input?.skip ?? 0,
        include: {
          contestInfo: true,
          ideas: {
            where: {
              idea: {
                active: true,
                state: 'PUBLISHED'
              }
            },
            include: {
              idea: {
                select: {
                  id: true,
                  totalComments: true,
                  totalViews: true,
                  totalVotes: true
                }
              }
            }
          },
          room: {
            include: {
              roomInfo: true
            }
          },
          categories: true
        }
      });

      const countContest = await ctx.prisma.contest.count({
        where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true }, ...additionalWhereConditions] }
      });

      return { contest: result, count: countContest };
    }),
  get: protectedOrPublicProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const userId = ctx.session?.user?.id ?? '';

    const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

    const require_login = settings?.login.require_login === 'true';
    if (!ctx?.session.user && require_login) throw new Error('unauthorized');

    const winningIdeas = await ctx.prisma.idea.findMany({
      where: {
        ideaToContest: {
          some: {
            contestId: input.id
          }
        },
        active: true,
        state: 'PUBLISHED',
        AND: [
          {
            OR: [{ status: { hideIdeas: false } }, ...(userId ? [{ authors: { some: { id: userId } } }] : [])]
          },
          {
            OR: [{ bagId: null }, { bag: { ideavisible: true } }]
          },
          {
            OR: [
              {
                ideaToContest: { some: { contest: { privateIdeation: false } } }
              },
              {
                OR: [
                  { ideaToContest: { some: { contest: { users: { some: { id: userId ?? '' } } } } } },
                  ...(userId ? [{ authors: { some: { id: userId } } }] : [])
                ]
              }
            ]
          }
        ],
        OR: [
          {
            tag: {
              name: {
                contains: 'ganador',
                mode: 'insensitive'
              }
            }
          },
          {
            tag: {
              name: {
                contains: 'Ganadora',
                mode: 'insensitive'
              }
            }
          }
        ]
      },
      include: {
        attachments: true,
        authors: true,
        tag: true,
        bag: true,
        createdBy: true,
        comments: true,
        category: true,
        status: true,
        tags: true,
        lifeCycleHistoric: {
          include: {
            user: true,
            status: true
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
        }
      },
      take: 10
    });

    const dataContest = await ctx.prisma.contest.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        contestInfo: true,
        ideas: {
          take: 10,
          orderBy: {
            idea: {
              createdAt: 'desc'
            }
          },
          where: {
            idea: {
              active: true,
              state: 'PUBLISHED',
              id: {
                notIn: winningIdeas.map((idea) => idea.id)
              }
            },
            AND: [
              {
                OR: [
                  { idea: { status: { hideIdeas: false } } },
                  ...(userId ? [{ idea: { authors: { some: { id: userId } } } }] : []) // Condición para el autor
                ]
              },
              {
                OR: [{ idea: { bagId: null } }, { idea: { bag: { ideavisible: true } } }]
              },
              {
                OR: [
                  {
                    contest: { privateIdeation: false }
                  },
                  {
                    idea: {
                      OR: [
                        { ideaToContest: { some: { contest: { users: { some: { id: userId } } } } } },
                        ...(userId ? [{ authors: { some: { id: userId } } }] : [])
                      ]
                    }
                  }
                ]
              }
            ]
          },
          include: {
            idea: {
              include: {
                attachments: true,
                authors: true,
                tag: true,
                bag: true,
                createdBy: true,
                comments: true,
                category: true,
                status: true,
                tags: true,
                lifeCycleHistoric: {
                  include: {
                    user: true,
                    status: true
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
                }
              }
            }
          }
        },
        room: {
          include: {
            roomInfo: true
          }
        },
        categories: true
      }
    });

    const ideas = await ctx.prisma.idea.aggregate({
      where: {
        ideaToContest: {
          some: {
            contestId: input.id
          }
        },
        active: true,
        state: 'PUBLISHED'
      },
      _count: {
        _all: true
      },
      _sum: {
        totalViews: true,
        totalComments: true,
        totalVotes: true
      }
    });

    if (!ctx.session.user) {
      if (dataContest.privateIdeation) {
        return {
          ...dataContest,
          counts: ideas,
          ideas: []
        };
      }
    }

    if (isUc3m) {
      winningIdeas.forEach((idea) => {
        idea.createdBy.name = null;
        idea.createdBy.email = null;
        idea.lifeCycleHistoric.forEach((lifeH) => {
          lifeH.user.name = null;
          lifeH.user.email = null;
        });
        idea.authors.forEach((author) => {
          author.name = null;
          author.email = null;
        });
      });

      dataContest.ideas.forEach((idea) => {
        idea.idea.createdBy.name = null;
        idea.idea.createdBy.email = null;
        idea.idea.lifeCycleHistoric.forEach((lifeH) => {
          lifeH.user.name = null;
          lifeH.user.email = null;
        });
        idea.idea.authors.forEach((author) => {
          author.name = null;
          author.email = null;
        });
      });
    }

    winningIdeas.forEach((idea) => {
      idea.createdBy = nullifyPassword(idea.createdBy);
      idea.lifeCycleHistoric.forEach((lifeH) => {
        lifeH.user = nullifyPassword(lifeH.user);
      });
      idea.authors.forEach((author) => {
        nullifyPassword(author);
      });
    });

    dataContest.ideas.forEach((idea) => {
      idea.idea.createdBy = nullifyPassword(idea.idea.createdBy);
      idea.idea.lifeCycleHistoric.forEach((lifeH) => {
        lifeH.user = nullifyPassword(lifeH.user);
      });
      idea.idea.authors.forEach((author) => {
        nullifyPassword(author);
      });
    });

    return {
      ...dataContest,
      winningIdeas,
      counts: ideas
    };
  }),

  getAnalyticsActive: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.contest.findMany({
        where: {
          active: true,
          startDate: {
            lte: input?.lte
          },
          endDate: {
            gte: input?.gte
          }
        },
        select: {
          id: true,
          contestInfo: {
            select: {
              languageId: true,
              title: true
            }
          }
        }
      });
    }),

  create: protectedProcedureAdmin
    .input(
      z.object({
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              title: z.string().optional(),
              description: z.string().optional(),
              additionalInformation: z.string().optional()
            })
          })
        ),
        privateIdeation: z.boolean(),
        image: z.string().optional(),
        legalBases: z.string().optional(),
        roomId: z.string().optional(),
        categories: z.array(z.string()),
        visibility: z.enum([ContestVisibility.PUBLIC, ContestVisibility.PRIVATE]).optional(),
        startDate: z.date(),
        voteDate: z.date().optional(),
        deliberationDate: z.date().optional(),
        endDate: z.date()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { roomId, categories, languagesInfo, ...data } = input;

      const contest = {
        ...data,
        categories: {
          connect: categories.map((c) => ({ id: c }))
        },
        contestInfo: {
          createMany: {
            data: languagesInfo.map((lang) => {
              return {
                languageId: lang.languageId,
                title: lang.info.title || '',
                description: lang.info.description || '',
                additionalInformation: lang.info.additionalInformation || ''
              };
            })
          }
        }
      };

      const contestWithRoom =
        roomId !== undefined && roomId !== ''
          ? {
              ...contest,
              room: {
                connect: {
                  id: roomId
                }
              }
            }
          : contest;

      const notificationToStartContest = await ctx.prisma.notification.findFirst({ where: { code: 'NoticePriorToStartContest' } });

      return ctx.prisma.$transaction(
        async (tx) => {
          const contestCreated = await tx.contest.create({ data: contestWithRoom });

          //noti faltando 2 dias para que comienze
          if (notificationToStartContest) {
            const startDate = new Date(data.startDate);
            startDate.setDate(startDate.getDate() - notificationToStartContest?.timeDifference || 2);
            if (isFuture(new Date(startDate))) {
              await createNotification({
                tx: tx,
                notificationCodes: ['NoticePriorToStartContest'],
                objectId: contestCreated.id,
                usersID: [ctx.session.user.id],
                sendingDate: startDate,
                objectType: 'contest'
              });
            }
          }

          await createObjectLog({
            tx: tx,
            oldFields: '',
            newFields: JSON.stringify(contestCreated),
            objectId: contestCreated.id,
            objectType: 'Contest',
            userId: ctx.session.user.id
          }).catch((err) => console.log(err));
          return contestCreated;
        },
        { maxWait: 20000, timeout: 60000 }
      );
    }),
  update: protectedProcedureAdmin
    .input(
      z.object({
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              title: z.string().optional(),
              description: z.string().optional(),
              additionalInformation: z.string().optional()
            })
          })
        ),
        privateIdeation: z.boolean(),
        image: z.string().optional(),
        legalBases: z.string().optional(),
        roomId: z.string().optional(),
        listToDeleteCategories: z.array(z.string()),
        listToAddCategories: z.array(z.string()),
        visibility: z.enum([ContestVisibility.PUBLIC, ContestVisibility.PRIVATE]).optional(),
        startDate: z.date(),
        voteDate: z.date().optional(),
        deleteImage: z.boolean(),
        deliberationDate: z.date().optional(),
        endDate: z.date(),
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { roomId, listToDeleteCategories, voteDate, deliberationDate, listToAddCategories, languagesInfo, id, deleteImage, ...data } =
        input;

      const contest = {
        ...data,
        ...(deleteImage ? { image: null } : {}),
        ...(data.image ? { image: data.image } : {}),
        deliberationDate: deliberationDate ? deliberationDate : null,
        voteDate: voteDate ? voteDate : null,
        categories: {
          connect: listToAddCategories.map((c) => ({ id: c })),
          disconnect: listToDeleteCategories.map((c) => ({ id: c }))
        },
        contestInfo: {
          createMany: {
            data: languagesInfo.map((lang) => {
              return {
                languageId: lang.languageId,
                title: lang.info.title || '',
                description: lang.info.description || '',
                additionalInformation: lang.info.additionalInformation || ''
              };
            })
          }
        }
      };

      const contestWithRoom =
        roomId !== undefined && roomId !== ''
          ? {
              ...contest,
              room: {
                connect: {
                  id: roomId
                }
              }
            }
          : contest;
      return ctx.prisma.$transaction(async (tx) => {
        const contestDb = await tx.contest.findUnique({ where: { id: id } });
        await tx.contestToLanguage.deleteMany({ where: { contestId: id } });
        const contestUpdated = await tx.contest.update({ data: contestWithRoom, where: { id: id } });

        await createObjectLog({
          tx: tx,
          oldFields: JSON.stringify(contestDb),
          newFields: JSON.stringify(contestUpdated),
          objectId: contestUpdated.id,
          objectType: 'Contest',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));

        const notificationToStartContest = await ctx.prisma.notification.findFirst({
          where: { code: 'NoticePriorToStartContest' }
        });

        if (!notificationToStartContest) {
          console.log("No notification configuration found for 'NoticePriorToStartContest'");
          return contestUpdated;
        }

        const notificationDate = new Date(input.startDate);
        notificationDate.setDate(notificationDate.getDate() - (notificationToStartContest.timeDifference ?? 2));

        if (isFuture(new Date(notificationDate))) {
          const notificationsUser = await ctx.prisma.notificationUser.findFirst({
            where: {
              notificationId: notificationToStartContest.id,
              userId: ctx.session.user.id,
              contestId: id
            }
          });
          if (notificationsUser && notificationsUser.sent) {
            await createNotification({
              tx: tx,
              notificationCodes: ['NoticePriorToStartContest'],
              objectId: id,
              usersID: [ctx.session.user.id],
              sendingDate: notificationDate,
              objectType: 'contest'
            });
          } else if (notificationsUser) {
            await ctx.prisma.notificationUser.update({
              where: { id: notificationsUser.id },
              data: { sendingDate: notificationDate }
            });
          } else {
            await createNotification({
              tx: tx,
              notificationCodes: ['NoticePriorToStartContest'],
              objectId: id,
              usersID: [ctx.session.user.id],
              sendingDate: notificationDate,
              objectType: 'contest'
            });
          }
        }

        return contestUpdated;
      });
    }),
  delete: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        const deleted = tx.contest.update({ data: { active: false }, where: { id: input.id } });

        await tx.notificationUser.deleteMany({
          where: {
            contestId: input.id,
            sent: false
          }
        });
        await createObjectLog({
          tx: tx,
          oldFields: { id: input.id },
          newFields: { id: 'deleted' },
          objectId: input.id,
          objectType: 'Contest',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));
        return deleted;
      });
    })
});
