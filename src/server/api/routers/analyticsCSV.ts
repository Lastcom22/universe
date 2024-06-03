import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '../trpc';
import { type DataFormatItemIdea, groupObjetsByInterval } from '@/utils/intervalDate/analyticDate';
import { type typeObjetsItemsGeneral } from '@/components/profile/Analytics/GeneralView/GeneralView';
import { formatDataCSVGeneral } from '@/utils/Analytics/FormatDataCsvGeneral';
import getUniqueUsers from '@/utils/formatUsers/uniqueUser';
import { FormatDataCSVParticipation, type UserCSV } from '@/utils/Analytics/FormatDataCsvParticipation';
import type { CommentAnalytics, GroupedComments } from '@/components/profile/Analytics/ParticipationAndTalent/Collaboration';
import { type IdeasPorCategoria } from '@/components/profile/Analytics/InnovationActivity/ReportsInnovation/ViewRoom';
import { rawFormat } from '@/utils/dates/rawFormat';
import FormatIdeasDate from '@/utils/diffDateLifeCycleGroup/diffeDateIdeas';

export const analyticsCSV = createTRPCRouter({
  getAllGeneral: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          dateStart: z.string().optional(),
          dateEnd: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const allIdeas = await ctx.prisma.idea.findMany({
        where: {
          active: true,
          state: 'PUBLISHED',
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          ROI: true,
          createdAt: true,
          updatedAt: true,
          ideaToContest: {
            select: {
              contestId: true
            }
          },
          status: {
            select: {
              id: true,
              name: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          },
          lifeCycleHistoric: {
            select: {
              id: true,
              createdAt: true,
              status: {
                select: {
                  order: true,
                  name: true,
                  LifeCycleGroup: {
                    select: {
                      order: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      const usersActives = await ctx.prisma.user.findMany({
        where: {
          OR: [
            {
              IdeaToUser: {
                some: {
                  AND: [
                    {
                      OR: [{ hasVoted: true }, { hasView: true }, { comment: true }]
                    },
                    {
                      updatedAt: {
                        gte: input?.gte,
                        lte: input?.lte
                      }
                    }
                  ]
                }
              }
            },
            {
              AND: [
                {
                  ideas: {
                    some: {
                      AND: [{ active: true }, { state: 'PUBLISHED' }]
                    }
                  }
                },
                {
                  createdAt: {
                    gte: input?.gte,
                    lte: input?.lte
                  }
                }
              ]
            }
          ]
        },

        select: {
          id: true,
          createdAt: true,
          updatedAt: true,
          ideas: {
            select: {
              id: true,
              createdAt: true,
              updatedAt: true
            },
            orderBy: {
              createdAt: 'desc'
            }
          },
          IdeaToUser: {
            include: {
              user: {
                select: {
                  id: true,
                  createdAt: true,
                  updatedAt: true,
                  ideas: {
                    select: {
                      id: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      const dateStartWithTime = `${input?.dateStart ?? ''}T00:00:00`;
      const DateEnd = new Date(`${input?.dateEnd ?? ''}T23:59:59`);

      const DateStart = new Date(dateStartWithTime);

      const {
        ObjetsItems,
        dataFormat,
        interval
      }: { ObjetsItems: typeObjetsItemsGeneral; dataFormat: DataFormatItemIdea[]; interval: string } = groupObjetsByInterval(
        allIdeas,
        DateStart,
        DateEnd
      ) as {
        ObjetsItems: typeObjetsItemsGeneral;
        dataFormat: DataFormatItemIdea[];
        interval: string;
      };

      const labels = Object.keys(ObjetsItems);

      const IdeasEvolved = dataFormat.filter((ideas) => ideas.status.LifeCycleGroup.order > 0);

      const IdeasFinalOrOutputStage = IdeasEvolved.filter((ideas) => ideas.status.LifeCycleGroup.order > 1);

      const IdeasStageFinal = IdeasFinalOrOutputStage.filter((ideas) => ideas.status.LifeCycleGroup.order === 2);

      const ideasToContest = dataFormat.filter((ideas) => ideas.ideaToContest.length > 0);

      const dataValues = labels.map((label) => ObjetsItems[label]?.length || 0);

      //counts

      const totalIdeas = dataValues.reduce((acc, elem) => acc + elem, 0);

      const UserToIdeas = usersActives?.filter((userToIdeas) => userToIdeas.ideas.length > 0);

      const withIdeas = UserToIdeas && usersActives && (UserToIdeas?.length / usersActives?.length) * 100;

      const columnsCSV = formatDataCSVGeneral({
        endDate: new Date(input?.lte ?? ''),
        ideasEvolved: IdeasEvolved,
        ideasInContest: ideasToContest,
        ideasInFinalStage: IdeasStageFinal,
        publishedIdeas: allIdeas,
        startDate: new Date(input?.gte ?? ''),
        usersActive: usersActives,
        userWithIdeas: UserToIdeas
      });

      return {
        labels,
        interval,
        dataValues,
        totalIdeas,
        ideasIncontest: ((ideasToContest.length / dataFormat.length) * 100).toFixed(0),
        IdeasEvolved: IdeasEvolved.length,
        IdeasFinalOrOutputStage: IdeasFinalOrOutputStage.length,
        IdeasStageFinal: IdeasStageFinal.length,
        userActive: usersActives.length,
        withIdeas,
        columnsCSV
      };
    }),

  getAllParticipationAndTalent: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          dateStart: z.string().optional(),
          dateEnd: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userActive = await ctx.prisma.user.findMany({
        where: {
          OR: [
            {
              IdeaToUser: {
                some: {
                  AND: [
                    {
                      OR: [{ hasVoted: true }, { hasView: true }, { comment: true }]
                    },
                    {
                      updatedAt: {
                        gte: input?.gte,
                        lte: input?.lte
                      }
                    }
                  ]
                }
              }
            },
            {
              AND: [
                {
                  ideas: {
                    some: {
                      AND: [{ active: true }, { state: 'PUBLISHED' }]
                    }
                  }
                },
                {
                  createdAt: {
                    gte: input?.gte,
                    lte: input?.lte
                  }
                }
              ]
            }
          ]
        },

        select: {
          id: true,
          createdAt: true,
          updatedAt: true,
          ideas: {
            select: {
              id: true,
              createdAt: true,
              updatedAt: true
            },
            orderBy: {
              createdAt: 'desc'
            }
          },
          IdeaToUser: {
            include: {
              user: {
                select: {
                  id: true,
                  createdAt: true,
                  updatedAt: true,
                  ideas: {
                    select: {
                      id: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      const userRegister = await ctx.prisma.user.findMany({
        where: {
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          confirmed: true,
          createdAt: true,
          emailVerified: true,
          updatedAt: true
        }
      });

      const UserToIdeas = userActive?.filter((userToIdeas) => userToIdeas.ideas.length > 0);

      const withIdeas = UserToIdeas && userActive && (UserToIdeas?.length / userActive?.length) * 100;

      const confirmedUser = userRegister?.filter((user) => user.confirmed);

      //only Read

      const userReadOnly = userActive
        ?.filter((user) => user.IdeaToUser.every((fil) => fil.hasView && !fil.comment && !fil.hasVoted))
        .filter((user) => user.ideas.length === 0);

      const uniqueUserRead = getUniqueUsers(userReadOnly);

      const [totalOnlyRead, subtractionUser] = [uniqueUserRead.length, userActive.length - uniqueUserRead.length];

      //comments and vote
      const userCommentAnVote = userActive
        ?.flatMap((user) => user.IdeaToUser.filter((fil) => fil.comment || fil.hasVoted))
        .filter((user) => user.user.ideas.length === 0);

      //user unique
      const user = userCommentAnVote.map((us) => us.user);
      const uniqueUser = getUniqueUsers(user);

      const [totalOnlyCommentAnVote, subtractionUserCommentAnVote] = [uniqueUser.length, userActive.length - uniqueUser.length];

      const dataCSV = FormatDataCSVParticipation({
        endDate: new Date(input?.lte ?? ''),
        startDate: new Date(input?.gte ?? ''),
        userConfirmad: confirmedUser,
        userReadOnly: uniqueUserRead as UserCSV[],
        userRegister: userRegister,
        usersActive: userActive,
        userWithIdeas: UserToIdeas,
        userWithVotedAndComm: uniqueUser as UserCSV[]
      });

      return {
        totalOnlyRead,
        subtractionUser,
        totalOnlyCommentAnVote,
        subtractionUserCommentAnVote,
        userActive: userActive.length,
        UserToIdeas: UserToIdeas.length,
        withIdeas,
        userRegister: userRegister.length,
        confirmedUser: confirmedUser.length,
        dataCSV
      };
    }),

  getAllCollaboration: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          dateStart: z.string().optional(),
          dateEnd: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const historicVoted = await ctx.prisma.historicVoted.findMany({
        where: {
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          createdAt: true,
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

      const ideas = await ctx.prisma.idea.findMany({
        where: {
          active: true,
          state: 'PUBLISHED',
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          contributor: {
            select: {
              id: true
            }
          },
          authors: {
            select: {
              id: true
            }
          }
        }
      });

      const commentsData = await ctx.prisma.comment.findMany({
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

      const dateStartWithTime = `${input?.dateStart ?? ''}T00:00:00`;
      const DateEnd = new Date(`${input?.dateEnd ?? ''}T23:59:59`);

      const DateStart = new Date(dateStartWithTime);

      const countIdeasWithAuthors = ideas.filter((idea) => idea.authors.length > 1).length;

      const countIdeasWithContributor = ideas.filter((idea) => idea.contributor.length > 0).length;

      const OnlyComments = commentsData.filter((comm) => !comm.isContribution);

      const allOnlyContubutions = commentsData.filter((contri) => contri.isContribution);

      const contributionAccept = allOnlyContubutions.filter((accept) => accept.accepted);

      const { ObjetsItems, dataFormat, interval }: { ObjetsItems: GroupedComments; dataFormat: CommentAnalytics[]; interval: string } =
        groupObjetsByInterval(OnlyComments, DateStart, DateEnd) as unknown as {
          ObjetsItems: GroupedComments;
          dataFormat: CommentAnalytics[];
          interval: string;
        };

      const { ObjetsItems: VotedData }: { ObjetsItems: GroupedComments } = groupObjetsByInterval(
        historicVoted,
        DateStart,
        DateEnd
      ) as unknown as {
        ObjetsItems: GroupedComments;
      };

      const labelsVoted = Object.keys(VotedData);

      const labels = Object.keys(ObjetsItems);
      const dataValues = labels.map((label) => ObjetsItems[label]?.length || 0);

      const dataValuesVoted = labelsVoted.map((label) => VotedData[label]?.length || 0);

      return {
        ideasWithMultipleAuthors: countIdeasWithAuthors,
        ideasWithContributor: countIdeasWithContributor,
        labels,
        interval,
        dataValues,
        dataValuesVoted,
        dataFormat: dataFormat.length,
        contributionAccept: contributionAccept.length,
        historicVoted: historicVoted.length,
        allOnlyContubutions: allOnlyContubutions.length
      };
    }),

  getAllInnovationActivityRoom: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          id: z.string(),
          dateStart: z.string().optional(),
          dateEnd: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const roomInfo = await ctx.prisma.room.findUniqueOrThrow({
        where: {
          id: input?.id
        },
        select: {
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            },
            select: {
              id: true,
              categoryId: true,
              createdAt: true,
              updatedAt: true,
              ideaToContest: {
                select: {
                  contestId: true
                }
              },
              status: {
                select: {
                  id: true,
                  LifeCycleGroup: {
                    select: {
                      order: true
                    }
                  }
                }
              }
            }
          },
          users: {
            select: {
              id: true
            }
          },
          contest: {
            select: {
              id: true
            }
          },
          categories: {
            select: {
              id: true,
              name: true
            }
          },
          roomInfo: {
            select: {
              languageId: true,
              name: true
            }
          }
        }
      });

      const totalUsuariosActive = await ctx.prisma.room.findUniqueOrThrow({
        where: {
          id: input?.id
        },
        include: {
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED'
            }
          },
          users: {
            where: {
              OR: [
                {
                  IdeaToUser: {
                    some: {
                      updatedAt: {
                        gte: input?.gte,
                        lte: input?.lte
                      },
                      idea: {
                        active: true,
                        state: 'PUBLISHED',
                        roomId: input?.id
                      }
                    }
                  }
                },
                {
                  ideas: {
                    some: {
                      active: true,
                      state: 'PUBLISHED',
                      roomId: input?.id,
                      createdAt: {
                        gte: input?.gte,
                        lte: input?.lte
                      }
                    }
                  }
                }
              ]
            }
          }
        }
      });

      const dateStartWithTime = `${input?.dateStart ?? ''}T00:00:00`;
      const DateEnd = new Date(`${input?.dateEnd ?? ''}T23:59:59`);

      const DateStart = new Date(dateStartWithTime);

      //category ideas

      const ideasPorCategoria: IdeasPorCategoria = {};

      roomInfo?.ideas.forEach((idea) => {
        const categoryId = idea.categoryId;
        if (!ideasPorCategoria[categoryId]) {
          ideasPorCategoria[categoryId] = 1;
        } else {
          ideasPorCategoria[categoryId]++;
        }
      });

      const { ObjetsItems: ideas, interval } = groupObjetsByInterval(roomInfo?.ideas, DateStart, DateEnd);

      const labels = Object.keys(ideas);

      const dataValues = labels.map((label) => ideas[label]?.length || 0);

      const dataRoomChart = roomInfo?.categories.map((categoria) => ideasPorCategoria[categoria.id] || 0);

      return {
        interval,
        dataValues,
        dataRoomChart,
        labels,
        labelsCategory: roomInfo?.categories.map((categoria) => categoria.name),
        roomInfo: roomInfo.roomInfo,
        totalUsuariosActive: totalUsuariosActive.users.length,
        totalIdeas: totalUsuariosActive.ideas.length,
        contestInroom: roomInfo.contest.length,
        userInRoom: roomInfo.users.length
      };
    }),
  getAllInnovationActivityContest: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          id: z.string()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const dataContest = await ctx.prisma.contest.findUnique({
        where: {
          id: input?.id
        },
        select: {
          id: true,
          startDate: true,
          voteDate: true,
          deliberationDate: true,
          endDate: true,
          contestInfo: {
            select: {
              title: true,
              languageId: true
            }
          },
          categories: {
            select: {
              id: true,
              name: true
            }
          },
          ideas: {
            where: {
              idea: {
                active: true,
                state: 'PUBLISHED',
                createdAt: {
                  gte: input?.gte,
                  lte: input?.lte
                }
              }
            },
            select: {
              idea: {
                select: {
                  id: true,
                  createdAt: true,
                  updatedAt: true,
                  totalViews: true,
                  totalComments: true,
                  totalVotes: true,
                  categoryId: true,
                  ideaToContest: {
                    select: {
                      contestId: true
                    }
                  },
                  status: {
                    select: {
                      id: true,
                      LifeCycleGroup: {
                        select: {
                          order: true
                        }
                      }
                    }
                  },
                  authors: {
                    select: {
                      id: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      const possibleUser = await ctx.prisma.user.findMany({
        where: {
          OR: [
            {
              IdeaToUser: {
                some: {
                  idea: {
                    active: true,
                    state: 'PUBLISHED',
                    ideaToContest: {
                      some: {
                        contestId: input?.id
                      }
                    }
                  }
                }
              }
            },
            {
              ideas: {
                some: {
                  active: true,
                  state: 'PUBLISHED',
                  ideaToContest: {
                    some: {
                      contestId: input?.id
                    }
                  }
                }
              }
            }
          ]
        },
        select: {
          id: true,
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              },
              ideaToContest: {
                some: {
                  contestId: input?.id
                }
              }
            },
            select: {
              id: true,
              createdAt: true,
              updatedAt: true
            }
          },
          IdeaToUser: {
            where: {
              idea: {
                active: true,
                state: 'PUBLISHED',
                createdAt: {
                  gte: input?.gte,
                  lte: input?.lte
                },
                ideaToContest: {
                  some: {
                    contestId: input?.id
                  }
                }
              }
            },
            select: {
              createdAt: true,
              hasLiked: true,
              hasView: true,
              hasVoted: true,
              comment: true,
              user: {
                select: {
                  id: true,
                  ideas: {
                    where: {
                      active: true,
                      state: 'PUBLISHED',
                      createdAt: {
                        gte: input?.gte,
                        lte: input?.lte
                      },
                      ideaToContest: {
                        some: {
                          contestId: input?.id
                        }
                      }
                    },
                    select: {
                      id: true,
                      createdAt: true,
                      updatedAt: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      const dateStartContest = rawFormat((dataContest?.startDate as unknown as string) ?? '');
      const dateEndContest = rawFormat((dataContest?.endDate as unknown as string) ?? '');

      const filteredObjectsContest = dataContest?.ideas.filter(
        (obj) => new Date(obj.idea.createdAt) >= new Date(input?.gte ?? '') && new Date(obj.idea.createdAt) <= new Date(input?.lte ?? '')
      );

      const totalInfo = filteredObjectsContest?.reduce(
        (acc, elem) => {
          return {
            views: acc.views + elem.idea?.totalViews ?? 0,
            comments: acc.comments + elem.idea?.totalComments ?? 0,
            voted: acc.voted + elem.idea?.totalVotes ?? 0
          };
        },
        { views: 0, comments: 0, voted: 0 }
      );

      const ideasInContest = dataContest?.ideas.map((idea) => idea.idea) ?? [];

      const { ObjetsItems: ideas, interval } = groupObjetsByInterval(ideasInContest, new Date(dateStartContest), new Date(dateEndContest));

      const labels = Object.keys(ideas);

      const dataValues = labels.map((label) => ideas[label]?.length || 0);

      const ideasPorCategoria: IdeasPorCategoria = {};

      ideasInContest.forEach((idea) => {
        const categoryId = idea.categoryId;
        if (!ideasPorCategoria[categoryId]) {
          ideasPorCategoria[categoryId] = 1;
        } else {
          ideasPorCategoria[categoryId]++;
        }
      });

      //users index

      const UserToIdeas = possibleUser?.filter((userToIdeas) => userToIdeas.ideas.length > 0);

      const userReadOnly = possibleUser
        ?.filter((user) => user.IdeaToUser.every((fil) => fil.hasView && !fil.comment && !fil.hasVoted))
        .filter((user) => user.ideas.length === 0);

      const uniqueUserRead = getUniqueUsers(userReadOnly);

      const [totalOnlyRead, subtractionUser] = [uniqueUserRead.length, possibleUser.length - uniqueUserRead.length];

      const userCommentAnVote = possibleUser
        ?.flatMap((user) => user.IdeaToUser.filter((fil) => fil.comment || fil.hasVoted))
        .filter((user) => user.user.ideas.length === 0);

      const userComment = userCommentAnVote.map((us) => us.user);
      const uniqueUser = getUniqueUsers(userComment);

      const [totalOnlyCommentAnVote, subtractionUserCommentAnVote] = [uniqueUser.length, possibleUser.length - uniqueUser.length];

      const DataCategory = dataContest?.categories.map((categoria) => ideasPorCategoria[categoria.id] || 0);

      return {
        totalInfo,
        interval,
        dataValues,
        labels,
        totalOnlyRead,
        subtractionUser,
        totalOnlyCommentAnVote,
        subtractionUserCommentAnVote,
        DataCategory,
        labelsCategory: dataContest?.categories.map((categoria) => categoria.name),
        UserToIdeas: UserToIdeas.length,
        possibleUser: possibleUser.length,
        contestInfo: dataContest?.contestInfo,
        startDateContest: dataContest?.startDate,
        endDateContest: dataContest?.endDate,
        ideasInContest: dataContest?.ideas.length,
        filteredObjectsContest: filteredObjectsContest?.length
      };
    }),

  getAllIdeasOutActivity: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          dateStart: z.string().optional(),
          dateEnd: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const ideasOutActivity = await ctx.prisma.idea.findMany({
        where: {
          active: true,
          state: 'PUBLISHED',
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          },
          roomId: null,
          ideaToContest: {
            none: {}
          }
        },
        select: {
          id: true,
          updatedAt: true,
          createdAt: true,
          status: {
            select: {
              id: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          }
        }
      });

      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                id: {
                  in: ideasOutActivity.flatMap((idea) => idea.id)
                }
              },
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          }
        },
        include: {
          karmaHistoric: {
            where: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                id: {
                  in: ideasOutActivity.flatMap((idea) => idea.id)
                }
              },
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            },
            include: {
              karma: true
            }
          },
          details: {
            include: {
              cities: true
            }
          }
        },
        orderBy: {
          karmaHistoric: {
            _count: 'desc'
          }
        }
      });

      const dateStartWithTime = `${input?.dateStart ?? ''}T00:00:00`;
      const DateEnd = new Date(`${input?.dateEnd ?? ''}T23:59:59`);

      const DateStart = new Date(dateStartWithTime);

      const { ObjetsItems: ideas, interval } = groupObjetsByInterval(ideasOutActivity, DateStart, DateEnd);

      const labels = Object.keys(ideas);

      const dataValues = labels.map((label) => ideas[label]?.length || 0);

      return {
        labels,
        dataValues,
        interval,
        userToKarma
      };
    }),

  getAllCategoryAnalytics: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional(),
          id: z.string(),
          dateStart: z.string().optional(),
          dateEnd: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const category = await ctx.prisma.category.findUnique({
        where: {
          id: input?.id
        },
        select: {
          id: true,
          name: true,
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            },
            select: {
              id: true,
              createdAt: true,
              updatedAt: true,
              ideaToContest: {
                select: {
                  contestId: true
                }
              },
              status: {
                select: {
                  id: true,
                  LifeCycleGroup: {
                    select: {
                      order: true
                    }
                  }
                }
              }
            }
          },
          users: {
            select: {
              id: true
            }
          },
          contests: {
            select: {
              id: true
            }
          }
        }
      });

      const dateStartWithTime = `${input?.dateStart ?? ''}T00:00:00`;
      const DateEnd = new Date(`${input?.dateEnd ?? ''}T23:59:59`);

      const DateStart = new Date(dateStartWithTime);

      const { ObjetsItems: ideas, interval } = groupObjetsByInterval(category?.ideas ?? [], DateStart, DateEnd);

      const labels = Object.keys(ideas);

      const dataValues = labels.map((label) => ideas[label]?.length || 0);

      return {
        labels,
        dataValues,
        interval,
        nameCategory: category?.name,
        ideasInCategary: category?.ideas.length
      };
    }),

  getAllHistoricLifeCycle: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const historyStatus = await ctx.prisma.lifeCycleHistoric.findMany({
        where: {
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          diffTime: true,
          idea: {
            select: {
              id: true
            }
          },
          oldStatus: {
            select: {
              id: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          },
          status: {
            select: {
              id: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      const ideas = await ctx.prisma.idea.findMany({
        where: {
          active: true,
          state: 'PUBLISHED',
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          ROI: true,
          createdAt: true,
          updatedAt: true,
          ideaToContest: {
            select: {
              contestId: true
            }
          },
          status: {
            select: {
              id: true,
              name: true,
              LifeCycleGroup: {
                select: {
                  order: true
                }
              }
            }
          },
          lifeCycleHistoric: {
            select: {
              id: true,
              createdAt: true,
              status: {
                select: {
                  order: true,
                  name: true,
                  LifeCycleGroup: {
                    select: {
                      order: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      // EnteredToRefined
      const fromEnteredToRefined = historyStatus.filter(
        (hist) => hist.oldStatus?.LifeCycleGroup.order === 0 && hist.status.LifeCycleGroup.order === 1
      );
      const diffAverageEnteredToRefined = fromEnteredToRefined.reduce((acc, elem) => acc + (elem.diffTime || 0), 0);
      const EnteredToImplantedAverage = fromEnteredToRefined.length > 0 ? diffAverageEnteredToRefined / fromEnteredToRefined.length : 0;
      //RefinedToImplanted

      const fromRefinedToImplanted = historyStatus.filter(
        (hist) => hist.oldStatus?.LifeCycleGroup.order === 1 && hist.status.LifeCycleGroup.order === 2
      );
      const diffAverageRefinedToImplanted = fromRefinedToImplanted.reduce((acc, elem) => acc + (elem.diffTime || 0), 0);
      const RefinedToImplantedAverage =
        fromRefinedToImplanted.length > 0 ? diffAverageRefinedToImplanted / fromRefinedToImplanted.length : 0;

      //ideass

      const IdeasstatusResivid = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 0);
      const IdeasstatusRefined = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 1);
      const IdeasstatusFinal = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 2);
      const IdeasstatusExit = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 3);

      //diffe

      const initialToOutputRange = FormatIdeasDate(ideas, 0, 3);

      const refinedToOutputRange = FormatIdeasDate(ideas, 1, 3);

      const initialToImplantadRange = FormatIdeasDate(ideas, 0, 2);

      return {
        IdeasstatusResivid: IdeasstatusResivid.length,
        IdeasstatusRefined: IdeasstatusRefined.length,
        IdeasstatusFinal: IdeasstatusFinal.length,
        IdeasstatusExit: IdeasstatusExit.length,
        initialToOutputRange,
        refinedToOutputRange,
        initialToImplantadRange,
        EnteredToImplantedAverage,
        RefinedToImplantedAverage,
        totalIdeas: ideas.length
      };
    })
});
