import { z } from 'zod';
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { ContestVisibility, RoleName } from '@prisma/client';
import createObjectLog from '@/utils/logs/createObjectLog';
import createNotification from '@/utils/notifications/createNotifications';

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

export const contestRouter = createTRPCRouter({
  getAll: publicProcedure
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
      const userAdmin = ctx.session?.user.role?.name === RoleName.ADMIN;
      const userMe = await ctx.prisma.user.findFirst({
        where: {
          id: ctx.session?.user.id
        },
        include: {
          rooms: true
        }
      });
      return ctx.prisma.contest
        .findMany({
          where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true }] },
          include: {
            contestInfo: true,
            ideas: {
              include: {
                idea: {
                  include: {
                    attachments: true,
                    ideaInfo: true,
                    authors: true,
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
                    userInteractions: true,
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
        })
        .then((contest) => {
          const contestFilters = contest.filter((c) => !c.room || userMe?.rooms.some((r) => r.id === c.room?.id));
          if (userAdmin) {
            return contest;
          } else {
            return contestFilters.filter((cont) => cont.visibility === 'PUBLIC');
          }
        });
    }),
  get: publicProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const dataContest = await ctx.prisma.contest.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        contestInfo: true,
        ideas: {
          where: {
            OR: [
              { idea: { status: { hideIdeas: false } } },
              ...(ctx.session ? [{ idea: { authors: { some: { id: ctx.session?.user.id } } } }] : []) // Condición para el autor
            ]
          },
          include: {
            idea: {
              include: {
                ideaInfo: true,
                attachments: true,
                authors: true,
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
                userInteractions: true,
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

    if (!ctx.session) {
      if (dataContest.privateIdeation) {
        return {
          ...dataContest,
          totalIdeasToContest: dataContest.ideas.length,
          ideas: []
        };
      }
    }

    const countIdeas = await ctx.prisma.contest.findFirstOrThrow({
      where: {
        id: input.id
      },
      include: {
        ideas: {
          where: {
           idea: {
            active: true
           }
          }
        }
      }
    });

    const userData = await ctx.prisma.user.findFirstOrThrow({
      where: {
        id: ctx.session?.user.id
      },
      include: {
        contests: true
      }
    });

    const userAdmin = ctx.session?.user.role?.name === RoleName.ADMIN;

    const dataContestFiltered = {
      ...dataContest,
      totalIdeasToContest: countIdeas.ideas.length,
      ideas: dataContest.ideas.filter(
        (idea) =>
          userData.contests.some((contUs) => idea.contestId === contUs.id) ||
          idea.idea.authors.some((aut) => aut.id === ctx.session?.user.id)
      )
    };
    const totalIdeasToContest = {
      ...dataContest,
      totalIdeasToContest: countIdeas.ideas.length
    };

    return dataContest.privateIdeation && !userAdmin ? dataContestFiltered : totalIdeasToContest;
  }),

  getContestAnalytics: protectedProcedure
    .input(
      z
        .object({
          id: z.string(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.contest.findUnique({
        where: {
          id: input?.id
        },
        include: {
          contestInfo: true,
          categories: true,
          ideas: {
            include: {
              idea: {
                include: {
                  status: {
                    include: {
                      LifeCycleGroup: true
                    }
                  },
                  ideaToContest: true,
                  authors: true
                }
              }
            }
          }
        }
      });
    }),

  getAnalyticsActive: protectedProcedure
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
        include: {
          ideas: true,
          contestInfo: {
            include: {
              language: true
            }
          }
        }
      });
    }),

  create: protectedProcedure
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
      const AdvanceNoticeAtTheEndOfTheContest = await ctx.prisma.notification.findFirst({
        where: { code: 'AdvanceNoticeAtTheEndOfTheContest' }
      });

      return ctx.prisma.$transaction(
        async (tx) => {
          const contestCreated = await tx.contest.create({ data: contestWithRoom });

          //noti inicio de concurso
          await createNotification({
            tx: tx,
            notificationCodes: ['ContestInit'],
            objectId: contestCreated.id,
            ofUsers: ctx.session.user.id,
            sendingDate: data.startDate,
            objectType: 'contest'
          });
          //noti inicio de votacion
          if (data.voteDate) {
            await createNotification({
              tx: tx,
              notificationCodes: ['InitVotingContest'],
              objectId: contestCreated.id,
              sendingDate: data.voteDate,
              objectType: 'contest'
            });
          }

          //noti inicio de deliberacion
          if (data.deliberationDate) {
            await createNotification({
              tx: tx,
              notificationCodes: ['InitDeliberationInContest'],
              objectId: contestCreated.id,
              sendingDate: data.deliberationDate,
              objectType: 'contest'
            });
          }

          //noti faltando 2 dias para que comienze
          if (notificationToStartContest) {
            const startDate = new Date(data.startDate);
            startDate.setDate(startDate.getDate() - notificationToStartContest?.timeDifference || 2);
            await createNotification({
              tx: tx,
              notificationCodes: ['NoticePriorToStartContest'],
              objectId: contestCreated.id,
              usersID: [ctx.session.user.id],
              sendingDate: startDate,
              objectType: 'contest'
            });
          }

          //noti mitad del concurso
          const differenceTime = data.endDate.getTime() - data.startDate.getTime();
          const halfDifference = differenceTime / 2;

          const HalfTime = new Date(data.startDate.getTime() + halfDifference);

          await createNotification({
            tx: tx,
            notificationCodes: ['HalfOfTheParticipationPhaseContest'],
            objectId: contestCreated.id,
            sendingDate: HalfTime,
            objectType: 'contest'
          });

          //noti 2 dias para que finalize
          if (AdvanceNoticeAtTheEndOfTheContest) {
            const twoDayEndDate = new Date(data.endDate);
            twoDayEndDate.setDate(twoDayEndDate.getDate() - AdvanceNoticeAtTheEndOfTheContest?.timeDifference || 2);
            await createNotification({
              tx: tx,
              notificationCodes: ['AdvanceNoticeAtTheEndOfTheContest'],
              objectId: contestCreated.id,
              sendingDate: twoDayEndDate,
              objectType: 'contest'
            });
          }

          //noti fin de contests

          await createNotification({
            tx: tx,
            notificationCodes: ['DateEndContest'],
            objectId: contestCreated.id,
            sendingDate: data.endDate,
            objectType: 'contest'
          });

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
  update: protectedProcedure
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
        deliberationDate: z.date().optional(),
        endDate: z.date(),
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { roomId, listToDeleteCategories, listToAddCategories, languagesInfo, id, ...data } = input;

      const contest = {
        ...data,
        ...(data.image ? { image: data.image } : {}),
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
        return contestUpdated;
      });
    }),
  delete: protectedProcedure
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
