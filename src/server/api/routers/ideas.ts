/* eslint-disable @typescript-eslint/no-floating-promises */
import { z } from 'zod';
import { createTRPCRouter, protectedOrPublicProcedure, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import addKarmaPoints from '@/utils/karma/karma-points';
import { IdeaState, IdeaType, type Prisma, type PrismaClient, type Role, RoleName } from '@prisma/client';
import createIdeaLog from '@/utils/logs/createIdeaLog';
import createNotification from '@/utils/notifications/createNotifications';
import CreateNotificationRepsol from '@/utils/notifications/createNotificationRepsol';
import { env } from '@/env.mjs';
import AuthorizedToEdit from '@/utils/IdeasActions/AuthorizedToEdit';
import { nullifyPassword } from '@/utils/excludePassword';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { ShowEvaluation } from '@/utils/config/showEvaluationInIdea';
import { type ISODateString } from 'next-auth';
import { subDays } from 'date-fns';

type Context = {
  session: {
    user: {
      id: string;
      role: Role | null;
      isBlocked: boolean;
      confirmed: boolean;
    } & {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
    expires: ISODateString;
  };
  prisma: PrismaClient;
  clientPublic: boolean;
};

async function validateRoomAccess(ctx: Context, roomId: string): Promise<boolean> {
  const accessRoom = await ctx.prisma.room.findUnique({
    where: {
      id: roomId
    },
    select: {
      id: true,
      users: {
        select: {
          id: true
        }
      },
      access: true
    }
  });

  if (!accessRoom) {
    throw new Error('Room not found');
  }

  if (accessRoom.access === 'DIRECT') {
    return true;
  }

  const userInRoom = accessRoom.users.find((x) => x.id === ctx.session.user.id);
  if (!userInRoom) {
    throw new Error('Access denied');
  }

  return true;
}

export const ideasRouter = createTRPCRouter({
  // getAllMap: publicProcedure.query(async ({ ctx }) => {
  //   const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
  //   const result = await ctx.prisma.idea.findMany({
  //     where: {
  //       active: true,
  //       state: 'PUBLISHED'
  //     },
  //     include: {
  //       createdBy: {
  //         include: {
  //           details: {
  //             include: {
  //               cities: true
  //             }
  //           }
  //         }
  //       }
  //     }
  //   });
  //   if (isUc3m) {
  //     result.forEach((idea) => {
  //       idea.createdBy.name = null;
  //       idea.createdBy.email = null;
  //       if (idea.createdBy.details) {
  //         idea.createdBy.details.firstLastName = null;
  //         idea.createdBy.details.firstName = null;
  //         idea.createdBy.details.secondLastName = null;
  //       }
  //     });
  //   }
  //   return result;
  // }),

  getIdeasExpert: protectedProcedure
    .input(
      z
        .object({
          filters: z.object({
            categories: z.array(z.string()).optional(),
            contests: z.array(z.string()).optional(),
            status: z.array(z.string()).optional()
          })
        })
        .optional()
    )
    .query(async ({ input, ctx }) => {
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

      const filterActive = input?.filters.contests?.length || input?.filters.categories?.length;

      const filters = {
        contests: filterActive ? input?.filters.contests ?? [] : userSession.contests.map((c) => c.id) ?? [],
        categories: filterActive ? input?.filters.categories ?? [] : userSession.categories.map((c) => c.id) ?? [],
        status: input?.filters.status?.length ? input?.filters.status : undefined
      };

      const invalidCategories = filters.categories?.filter(
        (categoryId) => !userSession.categories.some((category) => category.id === categoryId)
      );
      const invalidContests = filters.contests?.filter((contestId) => !userSession.contests.some((contest) => contest.id === contestId));

      if (invalidCategories?.length > 0 || invalidContests?.length > 0) {
        throw new Error('Unauthorized: Invalid categories or contests in filters.');
      }

      const whereIdeas: Prisma.IdeaWhereInput = {
        active: true,
        state: 'PUBLISHED',
        statusId: {
          in: filters.status
        },
        OR: [
          {
            AND: [
              {
                ideaToContest: {
                  none: {}
                },
                categoryId: {
                  in: filters.categories
                }
              }
            ]
          },
          {
            ideaToContest: {
              some: {
                contest: {
                  id: {
                    in: filters.contests
                  }
                }
              }
            }
          }
        ]
      };

      const sevenDaysAgo = {
        gte: subDays(new Date(), 7)
      };

      const getAllIdeas = await ctx.prisma.idea.findMany({
        where: { ...whereIdeas, createdAt: sevenDaysAgo },
        select: {
          id: true,
          status: true
        }
      });

      const getLifeCycle = await ctx.prisma.lifeCycle.findMany({
        where: {
          active: true
        },
        include: {
          _count: {
            select: {
              ideas: {
                where: whereIdeas
              }
            }
          }
        }
      });

      const getIdeasReport = await ctx.prisma.idea.count({
        where: {
          ...whereIdeas,
          reportDuplicate: true
        }
      });

      const getLastComments = await ctx.prisma.comment.count({
        where: {
          active: true,
          isContribution: false,
          idea: whereIdeas,
          createdAt: sevenDaysAgo
        }
      });

      const getUniqueIdeasWithComments = await ctx.prisma.comment.findMany({
        where: {
          active: true,
          isContribution: false,
          idea: whereIdeas,
          createdAt: sevenDaysAgo
        },
        distinct: ['ideaId'],
        select: {
          ideaId: true
        }
      });

      const getLastVotes = await ctx.prisma.historicVoted.count({
        where: {
          idea: whereIdeas,
          createdAt: sevenDaysAgo
        }
      });

      const getUniqueIdeasWithVotes = await ctx.prisma.historicVoted.findMany({
        where: {
          idea: whereIdeas,
          createdAt: sevenDaysAgo
        },
        distinct: ['ideaId'],
        select: {
          ideaId: true
        }
      });

      const getUniqueIdeasChangeStatus = await ctx.prisma.lifeCycleHistoric.findMany({
        where: {
          idea: whereIdeas,
          status: {
            order: {
              not: 0
            }
          },
          createdAt: sevenDaysAgo
        },
        distinct: ['ideaId'],
        select: {
          ideaId: true
        }
      });

      return {
        lastIdeas: getAllIdeas,
        lifeCycle: getLifeCycle,
        ideasReport: getIdeasReport,
        lastComments: getLastComments,
        uniqueIdeasWithComments: getUniqueIdeasWithComments.length,
        lastVotes: getLastVotes,
        uniqueIdeasWithVotes: getUniqueIdeasWithVotes.length,
        uniqueIdeasChangeStatus: getUniqueIdeasChangeStatus.length
      };
    }),

  getAll: protectedOrPublicProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          userId: z.string().optional(),
          draft: z.boolean().optional(),
          fav: z.boolean().optional(),
          filters: z
            .object({
              id: z.union([z.string(), z.object({ in: z.array(z.string()) })]).optional(),
              AND: z
                .array(
                  z.object({
                    OR: z
                      .array(
                        z.object({
                          title: z
                            .object({
                              contains: z.string().optional(),
                              mode: z.literal('insensitive')
                            })
                            .optional(),
                          description: z
                            .object({
                              contains: z.string().optional(),
                              mode: z.literal('insensitive')
                            })
                            .optional()
                        })
                      )
                      .optional(),
                    //language
                    languageId: z
                      .object({
                        in: z.array(z.string())
                      })
                      .optional(),
                    //category
                    categoryId: z
                      .object({
                        in: z.array(z.string())
                      })
                      .optional(),
                    //tagforIdea
                    tagId: z
                      .object({
                        in: z.array(z.string())
                      })
                      .optional(),
                    bagId: z
                      .object({
                        in: z.array(z.string())
                      })
                      .optional(),
                    //type
                    type: z
                      .object({
                        in: z.array(z.enum([IdeaType.IDEA, IdeaType.IMPROVABLE, IdeaType.POSITIVE]))
                      })
                      .optional(),

                    //status
                    statusId: z
                      .object({
                        in: z.array(z.string())
                      })
                      .optional(),
                    //Country
                    createdBy: z
                      .object({
                        details: z
                          .object({
                            cities: z
                              .object({
                                id: z.object({ in: z.array(z.string()) }).optional(),
                                countryId: z
                                  .object({
                                    in: z.array(z.string())
                                  })
                                  .optional()
                              })
                              .optional()
                          })
                          .optional()
                      })
                      .optional(),
                    //Contest
                    ideaToContest: z
                      .object({
                        some: z
                          .object({
                            isWinner: z.boolean().optional(),
                            contestId: z
                              .object({
                                in: z.array(z.string())
                              })
                              .optional()
                          })
                          .optional()
                      })
                      .optional(),
                    //tags
                    tags: z
                      .object({
                        some: z
                          .object({
                            id: z
                              .object({
                                in: z.array(z.string())
                              })
                              .optional()
                          })
                          .optional()
                      })
                      .optional(),
                    //Date
                    createdAt: z
                      .object({
                        gte: z.string().optional(),
                        lte: z.string().optional()
                      })
                      .optional(),
                    //featured
                    featured: z.boolean().optional()
                  })
                )
                .optional()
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
    .query(async ({ ctx, input }) => {
      //settings
      const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
      const require_login = settings?.login.require_login === 'true';
      if (!ctx?.session.user && require_login) throw new Error('unauthorized');

      const userData = ctx.session?.user?.id
        ? await ctx.prisma.user.findFirst({
            where: {
              id: ctx.session?.user.id
            },
            include: {
              contests: true
            }
          })
        : undefined;
      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
      const userAdmin = ctx.session?.user?.role?.name === RoleName.ADMIN;
      const results = await ctx.prisma.$transaction([
        ctx.prisma.idea.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          orderBy: input?.sort ?? undefined,
          where: {
            AND: [
              ...(input?.userId && !input?.fav ? [{ authors: { some: { id: input.userId } } }] : []),
              ...(input?.draft ? [{ state: 'DRAFT' as IdeaState }] : [{ active: true, state: 'PUBLISHED' as IdeaState }]),
              ...(input?.filters ? [input?.filters] : []),
              ...(input?.fav
                ? [
                    {
                      subscriptions: {
                        some: {
                          userId: input?.userId,
                          hard: true
                        }
                      }
                    }
                  ]
                : []),
              {
                roomId: null
              },
              {
                OR: [{ bagId: null }, { bag: { ideavisible: true } }]
              },
              ...(!userAdmin
                ? [
                    {
                      OR: [
                        { ideaToContest: { every: { contest: { privateIdeation: false } } } },
                        ...(ctx.session.user ? [{ authors: { some: { id: userData?.id } } }] : []),
                        ...(ctx.session.user
                          ? [
                              {
                                ideaToContest: {
                                  some: { contestId: { in: userData?.contests.map((contest) => contest.id) } }
                                }
                              }
                            ]
                          : [])
                      ]
                    },
                    {
                      OR: [{ status: { hideIdeas: false } }, ...(ctx.session.user ? [{ authors: { some: { id: userData?.id } } }] : [])]
                    }
                  ]
                : [])
            ]
          },
          include: {
            category: true,
            tag: true,
            status: {
              include: {
                LifeCycleGroup: true
              }
            },
            userInteractions: {
              where: {
                userId: ctx.session.user?.id ?? ''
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
            bag: true,
            createdBy: {
              include: {
                details: {
                  include: {
                    cities: true
                  }
                }
              }
            },
            authors: {
              include: {
                details: true
              }
            }
          }
        }),
        ctx.prisma.idea.count({
          where: {
            AND: [
              ...(input?.userId && !input?.fav ? [{ authors: { some: { id: input.userId } } }] : []),
              ...(input?.draft ? [{ state: 'DRAFT' as IdeaState }] : [{ active: true, state: 'PUBLISHED' as IdeaState }]),
              ...(input?.filters ? [input?.filters] : []),
              ...(input?.fav
                ? [
                    {
                      subscriptions: {
                        some: {
                          userId: input?.userId,
                          hard: true
                        }
                      }
                    }
                  ]
                : []),
              {
                roomId: null
              },
              {
                OR: [{ bagId: null }, { bag: { ideavisible: true } }]
              },
              ...(!userAdmin
                ? [
                    {
                      OR: [
                        { ideaToContest: { every: { contest: { privateIdeation: false } } } },
                        ...(ctx.session.user ? [{ authors: { some: { id: userData?.id } } }] : []),
                        ...(ctx.session.user
                          ? [
                              {
                                ideaToContest: {
                                  some: { contestId: { in: userData?.contests.map((contest) => contest.id) } }
                                }
                              }
                            ]
                          : [])
                      ]
                    },
                    {
                      OR: [{ status: { hideIdeas: false } }, ...(ctx.session.user ? [{ authors: { some: { id: userData?.id } } }] : [])]
                    }
                  ]
                : [])
            ]
          }
        })
      ]);

      if (isUc3m) {
        results[0].forEach((result) => {
          result.createdBy.name = null;
          result.createdBy.email = null;
          if (result.createdBy?.details) {
            result.createdBy.details.firstName = null;
            result.createdBy.details.secondLastName = null;
            result.createdBy.details.firstLastName = null;
          }
          result.authors.forEach((author) => {
            author.name = null;
            author.email = null;
            if (author.details) {
              author.details.firstName = null;
              author.details.firstLastName = null;
              author.details.secondLastName = null;
            }
          });
        });
      }

      results[0].forEach((result) => {
        result.createdBy = nullifyPassword(result.createdBy);
        result.authors.forEach((au) => {
          nullifyPassword(au);
        });
      });

      return results;
    }),

  getAllInAdmin: protectedProcedureAdmin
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

          if (field === 'createdBy' && subfield === 'name') {
            return { createdBy: { name: condition } };
          } else if (field === 'category' && subfield === 'name') {
            return { category: { name: condition } };
          } else if (field === 'status' && subfield === 'name') {
            return { status: { name: condition } };
          } else if (field === 'contest' && subfield === 'name') {
            return {
              ideaToContest: {
                some: {
                  contest: {
                    contestInfo: {
                      some: {
                        title: condition
                      }
                    }
                  }
                }
              }
            };
          } else if (field === 'room' && subfield === 'name') {
            return {
              Room: {
                roomInfo: {
                  some: {
                    name: condition
                  }
                }
              }
            };
          } else if (field === 'city' && subfield === 'name') {
            return {
              createdBy: {
                details: {
                  cities: {
                    name: condition
                  }
                }
              }
            };
          } else if (field === 'bag' && subfield === 'name') {
            return {
              bag: {
                bagInfo: {
                  some: {
                    name: condition
                  }
                }
              }
            };
          } else if (field === 'tags' && subfield === 'name') {
            return { tags: { some: { name: condition } } };
          } else if (field === 'tag' && subfield === 'name') {
            return { tag: { name: condition } };
          } else if (field === 'extraField' && subfield) {
            return {
              valueExtraField: {
                some: {
                  ideaExtraFieldId: subfield,
                  value: condition
                }
              }
            };
          } else if (subfield) {
            return { [field]: { [subfield]: condition } };
          } else {
            return { [field]: condition };
          }
        }
        return {};
      });

      const finalWhereCondition = {
        active: true,
        state: IdeaState.PUBLISHED,
        [logicOperator.toUpperCase()]: whereConditions
      };

      const ideas = await ctx.prisma.idea.findMany({
        skip: page * pageSize,
        take: pageSize,
        orderBy: {
          createdAt: 'desc'
        },
        where: finalWhereCondition,
        include: {
          valueExtraField: true,
          tags: true,
          tag: true,
          bag: {
            select: {
              id: true,
              bagInfo: {
                select: {
                  name: true
                }
              }
            }
          },
          Room: {
            include: {
              roomInfo: true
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
              valueExtraFields: true,
              details: {
                include: {
                  cities: {
                    include: {
                      Countries: true
                    }
                  }
                }
              }
            }
          },
          category: true,
          status: true,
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
                }
              }
            }
          }
        }
      });

      const totalIdeas = await ctx.prisma.idea.count({
        where: finalWhereCondition
      });

      return {
        ideas,
        totalIdeas,
        totalPages: Math.ceil(totalIdeas / pageSize)
      };
    }),

  getAllInAdminPaginated: protectedProcedureAdmin
    .input(
      z.object({
        page: z.number().min(0).default(0),
        pageSize: z.number().min(1).max(1000).default(100)
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize } = input;

      const ideas = await ctx.prisma.idea.findMany({
        skip: page * pageSize,
        take: pageSize,
        where: {
          active: true,
          state: 'PUBLISHED'
        },
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          valueExtraField: true,
          tags: true,
          tag: true,
          bag: {
            select: {
              id: true,
              bagInfo: {
                select: {
                  name: true
                }
              }
            }
          },
          Room: {
            include: {
              roomInfo: true
            }
          },
          attachments: {
            select: {
              id: true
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
              valueExtraFields: true,
              details: {
                include: {
                  cities: {
                    include: {
                      Countries: true
                    }
                  }
                }
              }
            }
          },
          category: true,
          status: true,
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
                }
              }
            }
          }
        }
      });

      const totalIdeas = await ctx.prisma.idea.count({
        where: {
          active: true,
          state: 'PUBLISHED'
        }
      });

      return {
        ideas,
        totalIdeas,
        totalPages: Math.ceil(totalIdeas / pageSize)
      };
    }),

  getAllInExpertAreaPaginated: protectedProcedureAdmin
    .input(
      z.object({
        page: z.number().min(0).default(0),
        pageSize: z.number().min(1).max(1000).default(100)
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize } = input;

      const ideas = await ctx.prisma.idea.findMany({
        skip: page * pageSize,
        take: pageSize,
        where: {
          active: true,
          state: 'PUBLISHED'
        },
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          _count: {
            select: {
              lifeCycleHistoric: {
                where: {
                  comment: {
                    not: null
                  }
                }
              },
              comments: {
                where: {
                  active: true,
                  type: 'IDEA',
                  isContribution: true
                }
              }
            }
          },
          createdBy: {
            include: {
              valueExtraFields: true,
              details: true
            }
          },
          tag: true,
          Room: {
            include: {
              roomInfo: {
                include: {
                  language: true
                }
              }
            }
          },
          status: true,
          ideaToContest: {
            include: {
              contest: {
                include: {
                  contestInfo: {
                    include: {
                      language: true
                    }
                  }
                }
              }
            }
          },
          category: true,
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
                }
              },
              user: {
                include: {
                  details: true
                }
              },
              comment: true
            }
          }
        }
      });

      ideas.forEach((idea) => {
        idea.createdBy = nullifyPassword(idea.createdBy);
      });

      const totalIdeas = await ctx.prisma.idea.count({
        where: {
          active: true,
          state: 'PUBLISHED'
        }
      });

      return {
        ideas,
        totalIdeas,
        totalPages: Math.ceil(totalIdeas / pageSize)
      };
    }),

  getIdeasInExpertAreaAdmin: protectedProcedure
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

          if (field === 'contest' && subfield === 'name') {
            return {
              ideaToContest: {
                some: {
                  contest: {
                    contestInfo: {
                      some: {
                        title: condition
                      }
                    }
                  }
                }
              }
            };
          } else if (field === 'room' && subfield === 'name') {
            return {
              Room: {
                roomInfo: {
                  some: {
                    name: condition
                  }
                }
              }
            };
          } else if (field === 'reportDuplicate') {
            const booleanCondition = condition === 'true';
            return { [field]: booleanCondition };
          } else if (field === 'revisions' && subfield === 'name') {
            return {
              revisions: {
                [condition === 'true' ? 'some' : 'none']: {}
              }
            };
          } else if (field === 'extraField' && subfield) {
            return {
              createdBy: {
                valueExtraFields: {
                  some: {
                    userExtraFieldId: subfield,
                    value: condition
                  }
                }
              }
            };
          } else if (subfield) {
            return { [field]: { [subfield]: condition } };
          } else {
            return { [field]: condition };
          }
        }
        return {};
      });

      const userMe = await ctx.prisma.user.findUniqueOrThrow({
        where: {
          id: ctx.session.user.id
        },
        include: {
          categories: {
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

      const finalWhereCondition = {
        active: true,
        state: IdeaState.PUBLISHED,
        ...(ctx.session.user.role?.name !== 'ADMIN'
          ? {
              OR: [
                {
                  AND: [{ categoryId: { in: userMe?.categories.map((cat) => cat.id) } }, { ideaToContest: { none: {} } }]
                },
                {
                  ideaToContest: {
                    some: {
                      contestId: { in: userMe?.contests.map((con) => con.id) }
                    }
                  }
                }
              ]
            }
          : {}),
        [logicOperator.toUpperCase()]: whereConditions
      };

      const ideas = await ctx.prisma.idea.findMany({
        skip: page * pageSize,
        take: pageSize,
        orderBy: {
          createdAt: 'desc'
        },
        where: finalWhereCondition,
        include: {
          _count: {
            select: {
              lifeCycleHistoric: {
                where: {
                  comment: {
                    not: null
                  }
                }
              },
              comments: {
                where: {
                  active: true,
                  type: 'IDEA',
                  isContribution: true
                }
              }
            }
          },
          createdBy: {
            include: {
              valueExtraFields: true,
              details: true
            }
          },
          tag: true,
          Room: {
            include: {
              roomInfo: {
                include: {
                  language: true
                }
              }
            }
          },
          status: true,
          ideaToContest: {
            include: {
              contest: {
                include: {
                  contestInfo: {
                    include: {
                      language: true
                    }
                  }
                }
              }
            }
          },
          category: true,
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
                }
              },
              user: true,
              comment: true
            }
          }
        }
      });

      ideas.forEach((idea) => {
        idea.createdBy = nullifyPassword(idea.createdBy);
      });

      const totalIdeas = await ctx.prisma.idea.count({ where: finalWhereCondition });

      return {
        ideas: ideas,
        totalIdeas: totalIdeas,
        totalPages: Math.ceil(totalIdeas / pageSize)
      };
    }),

  getIdeasImplanted: protectedOrPublicProcedure.query(async ({ ctx }) => {
    //settings
    const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
    const require_login = settings?.login.require_login === 'true';
    if (!ctx?.session.user && require_login) throw new Error('unauthorized');
    const userData = ctx.session?.user?.id
      ? await ctx.prisma.user.findFirst({
          where: {
            id: ctx.session?.user.id
          },
          include: {
            contests: true
          }
        })
      : undefined;
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const userAdmin = ctx.session?.user?.role?.name === RoleName.ADMIN;

    const results = await ctx.prisma.idea.findMany({
      orderBy: { createdAt: 'desc' },
      take: 4,
      where: {
        AND: [
          {
            OR: [{ bagId: null }, { bag: { ideavisible: true } }]
          },
          { active: true, state: 'PUBLISHED' },
          { status: { name: { in: ['implanted', 'implantado', 'implantato', 'Implantada'], mode: 'insensitive' } } },
          {
            roomId: null
          },
          ...(!userAdmin
            ? [
                {
                  OR: [
                    { ideaToContest: { every: { contest: { privateIdeation: false } } } },
                    ...(ctx.session.user ? [{ authors: { some: { id: userData?.id } } }] : []),
                    {
                      ideaToContest: {
                        some: { contestId: { in: userData?.contests.map((contest) => contest.id) } }
                      }
                    }
                  ]
                },
                {
                  OR: [{ status: { hideIdeas: false } }, ...(ctx.session.user ? [{ authors: { some: { id: userData?.id } } }] : [])]
                }
              ]
            : [])
        ]
      },
      include: {
        category: true,
        status: {
          include: {
            LifeCycleGroup: true
          }
        },
        bag: true,
        tag: true,
        userInteractions: {
          where: {
            userId: ctx.session.user?.id ?? ''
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
            details: {
              include: {
                cities: true
              }
            }
          }
        },
        authors: {
          include: {
            details: true
          }
        }
      }
    });

    if (isUc3m) {
      results.forEach((result) => {
        result.createdBy.name = null;
        result.createdBy.email = null;
        if (result.createdBy?.details) {
          result.createdBy.details.firstName = null;
          result.createdBy.details.secondLastName = null;
          result.createdBy.details.firstLastName = null;
        }
        result.authors.forEach((author) => {
          author.name = null;
          author.email = null;
          if (author.details) {
            author.details.firstName = null;
            author.details.firstLastName = null;
            author.details.secondLastName = null;
          }
        });
      });
    }

    results.forEach((result) => {
      result.createdBy = nullifyPassword(result.createdBy);
      result.authors.forEach((au) => {
        nullifyPassword(au);
      });
    });

    return results;
  }),

  getAllExperts: protectedProcedure
    .input(
      z.object({
        take: z.number().optional(),
        skip: z.number().optional(),
        sort: z
          .object({
            totalComments: z.enum(['asc', 'desc']).optional(),
            totalViews: z.enum(['asc', 'desc']).optional(),
            createdAt: z.enum(['asc', 'desc']).optional()
          })
          .optional(),
        filters: z.object({
          categories: z.array(z.string()).optional(),
          contests: z.array(z.string()).optional(),
          status: z.array(z.string()).optional()
        })
      })
    )
    .query(async ({ input, ctx }) => {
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

      const filterActive = input?.filters.contests?.length || input?.filters.categories?.length;

      const filters = {
        contests: filterActive ? input?.filters.contests ?? [] : userSession.contests.map((c) => c.id) ?? [],
        categories: filterActive ? input?.filters.categories ?? [] : userSession.categories.map((c) => c.id) ?? [],
        status: input?.filters.status?.length ? input?.filters.status : undefined
      };

      const invalidCategories = filters.categories?.filter(
        (categoryId) => !userSession.categories.some((category) => category.id === categoryId)
      );
      const invalidContests = filters.contests?.filter((contestId) => !userSession.contests.some((contest) => contest.id === contestId));

      if (invalidCategories?.length > 0 || invalidContests?.length > 0) {
        throw new Error('Unauthorized: Invalid categories or contests in filters.');
      }

      const whereIdeas: Prisma.IdeaWhereInput = {
        active: true,
        state: 'PUBLISHED',
        statusId: {
          in: filters.status
        },
        OR: [
          {
            AND: [
              {
                ideaToContest: {
                  none: {}
                },
                categoryId: {
                  in: filters.categories
                }
              }
            ]
          },
          {
            ideaToContest: {
              some: {
                contest: {
                  id: {
                    in: filters.contests
                  }
                }
              }
            }
          }
        ]
      };

      const results = await ctx.prisma.$transaction([
        ctx.prisma.idea.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          orderBy: input?.sort ?? undefined,
          where: whereIdeas,
          include: {
            category: true,
            bag: true,
            tag: true,
            status: {
              include: {
                LifeCycleGroup: true
              }
            },
            userInteractions: {
              where: {
                userId: ctx.session.user?.id ?? ''
              }
            },
            createdBy: {
              include: {
                details: {
                  include: {
                    cities: true
                  }
                }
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
            authors: {
              include: {
                details: true
              }
            }
          }
        }),
        ctx.prisma.idea.count({
          where: whereIdeas
        })
      ]);

      results[0].forEach((result) => {
        result.createdBy = nullifyPassword(result.createdBy);
        result.authors.forEach((au) => {
          nullifyPassword(au);
        });
      });

      return results;
    }),

  getIdeaWithRevisions: protectedProcedure.input(z.object({ id: z.string().optional() })).query(async ({ ctx, input }) => {
    if (!input.id) return null;

    const userMe = await ctx.prisma.user.findUniqueOrThrow({
      where: {
        id: ctx.session.user.id
      },
      include: {
        categories: true,
        contests: true,
        role: true
      }
    });

    const ideaEvaluate = await ctx.prisma.idea.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        category: true,
        status: true,
        attachments: true,
        comments: {
          where: {
            active: true
          },
          include: {
            user: true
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
        mainIdea: {
          include: {
            duplicateIdea: true
          }
        },
        duplicateIdea: {
          include: {
            mainIdea: true
          }
        },
        managedSimilar: {
          include: {
            User: true
          }
        },
        ideaToContest: {
          include: {
            contest: {
              include: {
                contestInfo: {
                  include: {
                    language: true
                  }
                }
              }
            }
          }
        },
        lifeCycleHistoric: {
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            status: true,
            user: true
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
        CategoryHistoric: {
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            user: true,
            category: true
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
              }
            },
            user: {
              include: {
                details: true
              }
            },
            comment: true
          }
        }
      }
    });

    const isExpertContest = userMe?.contests.find(
      (cont) => ideaEvaluate.ideaToContest && ideaEvaluate.ideaToContest?.some((ideaCont) => ideaCont.contestId === cont.id)
    );
    const isExpertCategory = userMe?.categories.find(
      (c) => c.id === ideaEvaluate.categoryId && ideaEvaluate.ideaToContest && ideaEvaluate.ideaToContest?.length <= 0
    );

    if (isExpertCategory || isExpertContest || userMe.role?.name === RoleName.ADMIN) {
      return ideaEvaluate;
    } else {
      return null;
    }
  }),
  getIdeasOutActivityCount: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const IdeasOutActivity = await ctx.prisma.idea.count({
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
        }
      });

      return IdeasOutActivity;
    }),
  get: protectedOrPublicProcedure.input(z.object({ id: z.string().optional() })).query(async ({ ctx, input }) => {
    if (!input.id) return null;
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

    const require_login = settings?.login.require_login === 'true';
    if (!ctx?.session.user && require_login) throw new Error('unauthorized');

    const awaitResult = await ctx.prisma.idea.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        mainIdea: {
          include: {
            duplicateIdea: true
          }
        },
        duplicateIdea: {
          include: {
            mainIdea: true
          }
        },
        AbuseReport: {
          include: {
            Complaints: true
          }
        },
        category: true,
        bag: true,
        tag: true,
        status: true,
        comments: {
          where: {
            active: true
          },
          include: {
            user: true
          }
        },
        valueExtraField: {
          where: {
            ideaExtraField: {
              hide: false
            }
          },
          orderBy: {
            ideaExtraField: {
              position: 'asc'
            }
          },
          include: {
            ideaExtraField: true
          }
        },
        contributor: {
          include: {
            details: true
          }
        },
        attachments: true,
        ideaToContest: {
          include: {
            contest: {
              include: {
                contestInfo: {
                  include: {
                    language: true
                  }
                }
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
        CategoryHistoric: {
          include: {
            user: true,
            category: true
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
              }
            },
            user: {
              include: {
                details: true
              }
            },
            comment: true
          }
        },
        lifeCycleHistoric: {
          include: {
            user: {
              include: {
                details: true
              }
            },
            status: true
          }
        }
      }
    });

    const userMe = ctx.session.user
      ? await ctx.prisma.user.findUniqueOrThrow({
          where: {
            id: ctx.session.user.id
          },
          include: {
            categories: {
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
        })
      : undefined;

    const userAutors = awaitResult.authors.some((aut) => aut.id === userMe?.id);

    const experCatgory = userMe ? userMe.categories.some((c) => c.id === awaitResult.categoryId) : undefined;

    const userExpert = userMe?.contests?.some((userContest) =>
      awaitResult.ideaToContest.some((ideaContest) => ideaContest.contestId === userContest.id)
    );

    const result = {
      ...awaitResult,
      revisions:
        userMe && ShowEvaluation(!!awaitResult.ideaToContest, userExpert, experCatgory, userAutors, settings.evaluation_idea)
          ? awaitResult.revisions
          : []
    };

    if (isUc3m) {
      result.createdBy.name = null;
      result.createdBy.email = null;
      if (result.createdBy.details) {
        result.createdBy.details.firstLastName = null;
        result.createdBy.details.secondLastName = null;
        result.createdBy.details.firstName = null;
      }
      result.authors.forEach((author) => {
        author.name = null;
        author.email = null;
        if (author.details) {
          author.details.firstName = null;
          author.details.secondLastName = null;
          author.details.firstLastName = null;
        }
      });
      result.CategoryHistoric.forEach((c) => {
        c.user.name = null;
        c.user.email = null;
      });
      result.lifeCycleHistoric.forEach((s) => {
        s.user.name = null;
        s.user.email = null;
        if (s.user.details) {
          s.user.details.firstName = null;
          s.user.details.secondLastName = null;
          s.user.details.firstLastName = null;
        }
      });
      result.revisions.forEach((r) => {
        r.user.name = null;
        r.user.email = null;
        if (r.user.details) {
          r.user.details.firstName = null;
          r.user.details.secondLastName = null;
          r.user.details.firstLastName = null;
        }
      });
      result.comments.forEach((c) => {
        c.user.name = null;
        c.user.email = null;
      });
      result.contributor.forEach((c) => {
        c.name = null;
        c.email = null;
        if (c.details) {
          c.details.firstName = null;
          c.details.secondLastName = null;
          c.details.firstLastName = null;
        }
      });
    }

    result.createdBy = nullifyPassword(result.createdBy);
    result.authors.forEach((au) => {
      nullifyPassword(au);
    });
    result.CategoryHistoric.forEach((c) => {
      c.user = nullifyPassword(c.user);
    });
    result.lifeCycleHistoric.forEach((s) => {
      s.user = nullifyPassword(s.user);
    });
    result.revisions.forEach((r) => {
      r.user = nullifyPassword(r.user);
    });
    result.comments.forEach((c) => {
      c.user = nullifyPassword(c.user);
    });
    result.contributor.forEach((c) => {
      nullifyPassword(c);
    });

    return result;
  }),

  create: protectedProcedure
    .input(
      z.object({
        type: z.enum([IdeaType.IDEA, IdeaType.IMPROVABLE, IdeaType.POSITIVE]),
        categoryId: z.string(),
        languageId: z.string(),
        title: z.string(),
        active: z.boolean(),
        description: z.string(),
        contestId: z.string().optional(),
        tags: z.array(z.string()),
        authors: z.array(z.string()),
        state: z.enum([IdeaState.DRAFT, IdeaState.PUBLISHED, IdeaState.DELETED]),
        image: z.string().optional(),
        roomId: z.string().optional(),
        attachments: z.array(
          z.object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
        ),
        listExtraFields: z.array(
          z.object({
            ideaExtraFieldId: z.string(),
            value: z.string()
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { categoryId, contestId, roomId, listExtraFields, languageId, tags, authors, ...data } = input;

      //settings
      const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
      const allow_ideas_only_inside_concurso = settings?.abstract.reception_of_ideas === 'allow_ideas_only_inside_concurso';
      if (!contestId && allow_ideas_only_inside_concurso) throw new Error('unauthorized');

      const initialStatus = await ctx.prisma.lifeCycle.findFirst({
        where: {
          order: 0
        }
      });

      if (contestId) {
        const now = new Date();
        const contest = await ctx.prisma.contest.findUnique({
          where: {
            id: contestId
          }
        });

        if (!contest) throw new Error('error');

        const endDate = contest.voteDate ?? contest.deliberationDate ?? contest.endDate;

        if (!(contest.startDate <= now && endDate >= now)) {
          throw new Error('error');
        }

        if (contest.roomId) {
          await validateRoomAccess(ctx, contest.roomId);
        }
      }

      if (!initialStatus) {
        throw new Error('No initial status found');
      }

      // Validación de roomId
      if (roomId) {
        await validateRoomAccess(ctx, roomId);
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
        attachments: {
          createMany: {
            data: input.attachments?.map((att) => {
              return {
                name: att.name,
                size: att.size,
                type: att.type,
                path: att.path
              };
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

      //users experts
      const UserExperts = contestId
        ? await ctx.prisma.user.findMany({
            where: {
              contests: {
                some: {
                  id: contestId
                }
              }
            }
          })
        : await ctx.prisma.user.findMany({
            where: {
              categories: {
                some: {
                  id: categoryId
                }
              }
            }
          });

      const expertsIds = UserExperts.map((experts) => experts.id);

      return ctx.prisma.$transaction(
        async (tx) => {
          const ideaCreated = await tx.idea.create({
            data: { ...ideaWithRoom },
            include: {
              status: true
            }
          });

          if (initialStatus) {
            await tx.lifeCycleHistoric.create({
              data: {
                userId: ctx.session.user.id,
                ideaId: ideaCreated.id ?? '',
                statusId: initialStatus.id
              }
            });
          }

          await tx.categoryHistoric.create({
            data: {
              categoryId: categoryId,
              ideaId: ideaCreated.id ?? '',
              userId: ctx.session.user.id
            }
          });

          if (authors.length === 0) {
            await addKarmaPoints(tx, ctx.session.user.id, 'k-post-single-idea', ideaCreated.id);
          } else {
            await createNotification({
              tx: tx,
              usersID: authors,
              notificationCodes: ['InvitationToCo-create'],
              objectType: 'idea',
              objectId: ideaCreated.id,
              ofUsers: ctx.session.user.id,
              icon: ideaCreated.status.image ?? ''
            });
          }

          if (contestId) {
            await tx.ideaToContest.create({
              data: {
                idea: {
                  connect: {
                    id: ideaCreated.id
                  }
                },
                contest: {
                  connect: {
                    id: contestId
                  }
                }
              }
            });
            if (authors.length > 0) {
              addKarmaPoints(tx, ctx.session.user.id, 'k-idea-group-name', ideaCreated.id);
            }
          }

          if (input.state === 'PUBLISHED') {
            if (input.attachments.length > 0) {
              addKarmaPoints(tx, ctx.session.user.id, 'k-attach-file', ideaCreated.id);
            }

            await createIdeaLog({
              tx: tx,
              oldFields: '',
              newFields: JSON.stringify(ideaCreated),
              ideaId: ideaCreated.id,
              userId: ctx.session.user.id
            });

            if (roomId) {
              await createNotification({
                tx: tx,
                usersID: [ctx.session.user.id],
                notificationCodes: ['CreateIdeaInRoom'],
                objectId: ideaCreated.id,
                objectType: 'idea',
                secondObjectId: roomId,
                secondObjectType: 'room',
                icon: ideaCreated.status.image ?? '',
                ofUsers: ctx.session.user.id
              });
            } else if (contestId) {
              await createNotification({
                tx: tx,
                usersID: [ctx.session.user.id],
                notificationCodes: ['IdeaInContest'],
                objectId: ideaCreated.id,
                objectType: 'idea',
                secondObjectId: contestId,
                secondObjectType: 'contest',
                icon: ideaCreated.status.image ?? '',
                ofUsers: ctx.session.user.id
              });
            } else {
              await createNotification({
                tx: tx,
                usersID: [ctx.session.user.id],
                notificationCodes: [initialStatus.id],
                objectType: 'idea',
                objectId: ideaCreated.id,
                icon: ideaCreated.status.image ?? '',
                ofUsers: ctx.session.user.id
              });
            }

            //notificacion a expertos

            await createNotification({
              tx: tx,
              usersID: expertsIds,
              notificationCodes: ['expertEvaluationScope'],
              objectType: 'idea',
              objectId: ideaCreated.id,
              icon: ideaCreated.status.image ?? ''
            });
          }
          //extrafield
          await tx.valueExtraField.createMany({
            data: listExtraFields.map((data) => {
              return {
                ideaExtraFieldId: data.ideaExtraFieldId,
                ideaId: ideaCreated.id,
                value: data.value
              };
            })
          });

          return ideaCreated;
        },
        { maxWait: 20000, timeout: 60000 }
      );
    }),
  updateWithContribution: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        categoryId: z.string(),
        active: z.boolean(),
        type: z.enum([IdeaType.IDEA, IdeaType.IMPROVABLE, IdeaType.POSITIVE]),
        languageId: z.string(),
        tags: z.array(z.string()),
        authors: z.array(z.string()),
        state: z.enum([IdeaState.DRAFT, IdeaState.PUBLISHED, IdeaState.DELETED]),
        image: z.string().optional(),
        attachments: z.array(
          z.object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
        ),
        contributionId: z.string().optional(),
        idUserContribution: z.string().optional(),
        listToDeleteTags: z.array(z.string()),
        listToAddTags: z.array(z.string()),
        listToDeleteAuthors: z.array(z.string()),
        listToAddAuthors: z.array(z.string()),
        deleteImage: z.boolean().optional(),
        listExtraFields: z
          .array(
            z.object({
              ideaId: z.string(),
              ideaExtraFieldId: z.string(),
              value: z.string(),
              id: z.string().optional()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, categoryId, languageId, idUserContribution, listExtraFields, contributionId, deleteImage, ...data } = input;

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
        const oldIdea = await tx.idea.findUnique({
          where: { id: id },
          include: { status: true, authors: true, ideaToContest: { include: { contest: true } }, bag: true }
        });

        const EditIdea = AuthorizedToEdit({ idea: oldIdea, user: { id: ctx.session.user.id ?? null } });

        if (!contributionId && !EditIdea.Authorized) throw new Error('Error');

        //There is no upsertMany so we have to delete all of them and createMany
        await tx.attachmentIdea.deleteMany({ where: { ideaId: id } });

        listExtraFields?.map(async (data) => {
          await tx.valueExtraField.upsert({
            where: data.id ? { id: data.id } : { id: '' },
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
          });
        });

        const ideaUpdated = await tx.idea.update({
          data: {
            title: data.title,
            active: data.active,
            description: data.description,
            type: data.type ?? 'IDEA',
            categoryId: categoryId,
            languageId: languageId,
            state: data.state,
            ...(deleteImage ? { image: null } : {}),
            ...(data.image ? { image: data.image } : {}),
            tags: idea.tags,
            ...(contributionId && idUserContribution
              ? {
                  contributor: {
                    connect: {
                      id: idUserContribution
                    }
                  }
                }
              : {}),
            authors: idea.authors,
            attachments: {
              createMany: {
                data: input.attachments?.map((att) => {
                  return {
                    name: att.name,
                    size: att.size,
                    type: att.type,
                    path: att.path
                  };
                })
              }
            }
          },
          where: {
            id: id
          }
        });

        if (contributionId) {
          const contribution = await tx.comment.findUniqueOrThrow({
            where: {
              id: contributionId
            }
          });
          await tx.comment.update({
            data: {
              accepted: true
            },
            where: {
              id: contributionId
            }
          });

          //ideas co-editar

          await createNotification({
            tx: tx,
            usersID: input.listToAddAuthors,
            notificationCodes: ['InvitationToCo-create'],
            objectType: 'idea',
            objectId: id,
            ofUsers: ctx.session.user.id
          });

          // if the contribution is written by s/else and is my idea
          if (contribution.userId !== oldIdea?.createdById && oldIdea?.createdById === ctx.session.user.id) {
            await addKarmaPoints(tx, ctx.session.user.id, 'k-idea-accept-other-contribution');
            await createNotification({
              tx: tx,
              usersID: [contribution.userId],
              notificationCodes: ['AcceptedContributionOnIdea'],
              objectId: oldIdea?.id,
              objectType: 'idea'
            });
          }

          // add points to contribution creator when it is accepted
          await addKarmaPoints(tx, contribution.userId, 'k-idea-accept-contribution');
        }

        //notifocation in state ampliar informacion

        if (oldIdea?.status.name.includes('Ampliar información')) {
          //users experts
          const contestId = oldIdea.ideaToContest[0]?.contestId;

          const UserExperts = contestId
            ? await ctx.prisma.user.findMany({
                where: {
                  contests: {
                    some: {
                      id: contestId
                    }
                  }
                },
                include: {
                  details: true
                }
              })
            : await ctx.prisma.user.findMany({
                where: {
                  categories: {
                    some: {
                      id: categoryId
                    }
                  }
                },
                include: {
                  details: true
                }
              });

          await CreateNotificationRepsol({
            tx,
            idea: oldIdea,
            newIdeaInfo: { title: input.title, description: input.description },
            users: UserExperts,
            codeNotification: 'ExpandInformationToExpert'
          });
        }

        const returnValue = createIdeaLog({
          tx: tx,
          oldFields: JSON.stringify(oldIdea),
          newFields: JSON.stringify(ideaUpdated),
          ideaId: id,
          userId: ctx.session.user.id
        });

        await addKarmaPoints(tx, ctx.session.user.id, 'k-edit-idea');

        await createNotification({
          tx: tx,
          notificationCodes: ['UpdateIdeaForExperts', ...(contributionId ? ['AcceptedContributionOnIdea'] : [])],
          objectId: id,
          usersID: [''],
          objectType: 'idea'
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
            comment: false,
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
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        type: z.enum([IdeaType.IDEA, IdeaType.IMPROVABLE, IdeaType.POSITIVE]).optional(),
        tagId: z.string().optional(),
        Comment: z.string().optional(),
        ROI: z.string().optional(),
        title: z.string().optional(),
        description: z.string().optional(),
        statusId: z.string().optional(),
        listToDeleteTags: z.array(z.string()).optional(),
        listToAddTags: z.array(z.string()).optional(),
        categoryId: z.string().optional(),
        featured: z.boolean().optional(),
        info: z.array(z.object({ langId: z.string(), title: z.string(), infoId: z.string().optional() })).optional(),
        createdById: z.string(),
        listExtraFields: z
          .array(
            z.object({
              ideaId: z.string(),
              ideaExtraFieldId: z.string().nullable(),
              value: z.string(),
              id: z.string().optional()
            })
          )
          .optional()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        if (input.hasOwnProperty('featured')) {
          await tx.idea.updateMany({
            data: {
              featured: false
            },
            where: {
              featured: true
            }
          });

          await addKarmaPoints(tx, input.createdById, 'k-featured-idea');
        }

        const oldIdea = await tx.idea.findUnique({
          where: { id: input.id },
          include: { lifeCycleHistoric: { orderBy: { createdAt: 'desc' }, take: 1 }, ideaToContest: true }
        });
        const DatalifeCycleHistoric = await tx.lifeCycleHistoric.findFirst({
          where: { ideaId: input.id, statusId: input.statusId },
          orderBy: { createdAt: 'desc' }
        });

        const ideaUpdated = await tx.idea.update({
          data: {
            ...(input.title ? { title: input.title } : {}),
            ...(input.description ? { description: input.description } : {}),
            ...(input.type ? { type: input.type } : {}),
            ...(input.ROI ? { ROI: input.ROI } : {}),
            ...(input.statusId ? { statusId: input.statusId } : {}),
            ...(input.featured ? { featured: input.featured } : {}),
            ...(input.categoryId ? { categoryId: input.categoryId } : {}),
            ...(input.tagId ? { tagId: input.tagId } : {}),
            ...(input.listToDeleteTags && input.listToAddTags
              ? {
                  tags: {
                    connectOrCreate: input.listToAddTags.map((t) => {
                      return {
                        where: { name: t },
                        create: { name: t }
                      };
                    }),
                    disconnect: input.listToDeleteTags?.map((t) => {
                      return { name: t };
                    })
                  }
                }
              : {})
          },
          where: {
            id: input.id
          },
          include: {
            status: true,
            createdBy: true,
            category: true
          }
        });

        input.listExtraFields?.map(async (data) => {
          if (data.ideaExtraFieldId) {
            await tx.valueExtraField.upsert({
              where: data.id ? { id: data.id } : { id: '' },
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
            });
          }
        });

        if (input.statusId && oldIdea) {
          const oldDateStatus = new Date(oldIdea.lifeCycleHistoric[0]?.createdAt ?? '').getTime();
          const nowDate = new Date().getTime();
          const diffTime = Math.abs(oldDateStatus - nowDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (oldIdea?.statusId === input.statusId) {
            if (DatalifeCycleHistoric) {
              await tx.lifeCycleHistoric.update({
                where: {
                  id: DatalifeCycleHistoric.id
                },
                data: {
                  comment: input.Comment
                }
              });
            }
          } else {
            if (input.Comment) {
              await tx.idea.update({
                where: {
                  id: oldIdea?.id
                },
                data: {
                  totalComments: oldIdea.totalComments + 1
                }
              });
            }
            await tx.lifeCycleHistoric.create({
              data: {
                userId: ctx.session.user.id,
                ideaId: oldIdea?.id ?? '',
                statusId: input.statusId,
                comment: input.Comment,
                oldStatusId: oldIdea.statusId,
                diffTime: isNaN(diffDays - 1) ? 0 : diffDays - 1
              }
            });

            await createNotification({
              tx: tx,
              notificationCodes: [input.statusId],
              icon: ideaUpdated.status.image ?? '',
              objectId: input.id,
              secondObjectId: oldIdea.statusId,
              secondObjectType: 'lifeCycle',
              comment: input.Comment,
              usersID: [oldIdea?.createdById ?? ''],
              ofUsers: oldIdea?.createdById,
              objectType: 'idea'
            });
            const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

            if (
              ideaUpdated.status.name.includes('Comunicada') &&
              (ideaUpdated.type === 'IMPROVABLE' || ideaUpdated.type === 'POSITIVE') &&
              isRepsol
            ) {
              await CreateNotificationRepsol({
                codeNotification: 'NotificationToExternalExperts',
                idea: ideaUpdated,
                tx: tx
              });
            }
          }
        }

        await createIdeaLog({
          tx: tx,
          oldFields: JSON.stringify(oldIdea),
          newFields: JSON.stringify(ideaUpdated),
          ideaId: ideaUpdated.id,
          userId: ctx.session.user.id
        });

        if (input.featured) {
          await createNotification({
            tx: tx,
            notificationCodes: ['FeaturedIdea'],
            objectId: input.id,
            usersID: [oldIdea?.createdById ?? ''],
            objectType: 'idea'
          });
        }

        if (input.categoryId && input.categoryId !== oldIdea?.categoryId) {
          await tx.categoryHistoric.create({
            data: {
              userId: ctx.session.user.id,
              ideaId: oldIdea?.id ?? '',
              categoryId: input.categoryId
            }
          });
          //notificacion a expertos
          const UserExperts = await ctx.prisma.user.findMany({
            where: {
              categories: {
                some: {
                  id: input.categoryId
                }
              }
            }
          });

          const expertsIds = UserExperts.map((experts) => experts.id);
          await createNotification({
            tx: tx,
            usersID: expertsIds,
            notificationCodes: ['expertChangeEvaluationScope'],
            objectType: 'category',
            objectId: input.categoryId,
            secondObjectId: oldIdea?.categoryId,
            secondObjectType: 'category'
          });
        }

        await createNotification({
          tx: tx,
          notificationCodes:
            oldIdea?.ideaToContest && oldIdea?.ideaToContest.length > 0 ? ['UpdateIdeaForExpertsContest'] : ['UpdateIdeaForExperts'],
          objectId: input.id,
          usersID: [oldIdea?.createdById ?? ''],
          objectType: 'idea'
        });
      });
    }),

  expelIdeaFromRoom: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        const oldIdea = await tx.idea.findUnique({ where: { id: input.id } });
        if (!oldIdea) return;

        await tx.idea.update({
          data: {
            roomId: null
          },
          where: {
            id: input.id
          }
        });

        await createIdeaLog({
          tx: tx,
          oldFields: JSON.stringify(oldIdea),
          newFields: JSON.stringify('{deleted: true}'),
          ideaId: oldIdea.id,
          userId: ctx.session.user.id
        });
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
        const oldIdea = await tx.idea.findUnique({ where: { id: input.id } });
        if (!oldIdea) return;

        if (ctx.session.user.id !== oldIdea.createdById) return;

        await tx.idea.update({
          data: {
            active: false,
            state: 'DELETED'
          },
          where: {
            id: input.id
          }
        });

        await createIdeaLog({
          tx: tx,
          oldFields: JSON.stringify(oldIdea),
          newFields: JSON.stringify('{deleted: true}'),
          ideaId: oldIdea.id,
          userId: ctx.session.user.id
        });
      });
    }),
  deleteManegerDuplicate: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        idIdea: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        await tx.managedSimilarIdeas.delete({
          where: {
            id: input.id
          }
        });
        await tx.idea.update({
          data: {
            reportDuplicate: false
          },
          where: {
            id: input.idIdea
          }
        });
      });
    }),

  updateStateMass: protectedProcedureAdmin
    .input(
      z.object({
        idStatus: z.string(),
        idIdeas: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idStatus, idIdeas } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idIdeas.map(async (idea) => {
            const oldIdea = await tx.idea.findUnique({
              where: { id: idea },
              include: {
                lifeCycleHistoric: { orderBy: { createdAt: 'desc' }, take: 1 },
                createdBy: true,
                category: true,
                status: true
              }
            });
            const newStatus = await tx.lifeCycle.findUnique({
              where: { id: idStatus }
            });

            if (oldIdea?.statusId !== idStatus && oldIdea) {
              const oldDateStatus = new Date(oldIdea.lifeCycleHistoric[0]?.createdAt ?? '').getTime();
              const nowDate = new Date().getTime();
              const diffTime = Math.abs(oldDateStatus - nowDate);
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

              await tx.idea.update({
                where: {
                  id: idea
                },
                data: {
                  statusId: idStatus
                }
              });

              await tx.lifeCycleHistoric.create({
                data: {
                  ideaId: idea,
                  diffTime: isNaN(diffDays - 1) ? 0 : diffDays - 1,
                  oldStatusId: oldIdea.statusId,
                  userId: ctx.session.user.id,
                  statusId: idStatus
                }
              });

              await createNotification({
                tx: tx,
                notificationCodes: [idStatus],
                secondObjectId: oldIdea.statusId,
                secondObjectType: 'lifeCycle',
                icon: newStatus?.image ?? '',
                objectId: idea,
                usersID: [oldIdea?.createdById ?? ''],
                ofUsers: oldIdea?.createdById,
                objectType: 'idea'
              });

              const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

              if (newStatus?.name.includes('Comunicada') && (oldIdea.type === 'IMPROVABLE' || oldIdea.type === 'POSITIVE') && isRepsol) {
                await CreateNotificationRepsol({
                  codeNotification: 'NotificationToExternalExperts',
                  idea: oldIdea,
                  tx: tx
                });
              }
            }
          })
        );
      });
    }),

  updateCategoryMass: protectedProcedureAdmin
    .input(
      z.object({
        idCategory: z.string(),
        idIdeas: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idCategory, idIdeas } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idIdeas.map(async (idea) => {
            const oldIdea = await tx.idea.findFirst({ where: { id: idea } });

            if (oldIdea?.categoryId !== idCategory) {
              await tx.idea.update({
                where: {
                  id: idea
                },
                data: {
                  categoryId: idCategory
                }
              });

              const UserExperts = await ctx.prisma.user.findMany({
                where: {
                  categories: {
                    some: {
                      id: idCategory
                    }
                  }
                }
              });

              const expertsIds = UserExperts.map((experts) => experts.id);
              await createNotification({
                tx: tx,
                usersID: expertsIds,
                notificationCodes: ['expertChangeEvaluationScope'],
                objectType: 'category',
                objectId: idCategory,
                secondObjectId: oldIdea?.categoryId,
                secondObjectType: 'category'
              });

              await tx.categoryHistoric.create({
                data: {
                  ideaId: idea,
                  userId: ctx.session.user.id,
                  categoryId: idCategory
                }
              });
            }
          })
        );
      });
    }),

  updateRoomMass: protectedProcedureAdmin
    .input(
      z.object({
        idRoom: z.string(),
        idIdeas: z.array(z.string()),
        deleteRoom: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { idRoom, idIdeas, deleteRoom } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const updateData = deleteRoom ? { roomId: null } : { roomId: idRoom };

        await tx.idea.updateMany({
          where: {
            id: {
              in: idIdeas
            }
          },
          data: updateData
        });
      });
    }),

  updateTagMass: protectedProcedureAdmin
    .input(
      z.object({
        idTags: z.string(),
        idIdeas: z.array(z.string()),
        deleteTag: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { idTags, idIdeas, deleteTag } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const updateData = deleteTag ? { tagId: null } : { tagId: idTags };

        await tx.idea.updateMany({
          where: {
            id: {
              in: idIdeas
            }
          },
          data: updateData
        });
      });
    }),

  DeleteIdeaMass: protectedProcedureAdmin
    .input(
      z.object({
        idIdeas: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idIdeas } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idIdeas.map(async (idea) => {
            await tx.idea.update({
              where: {
                id: idea
              },
              data: {
                active: false,
                state: 'DELETED'
              }
            });
          })
        );
      });
    }),

  updateContestMass: protectedProcedureAdmin
    .input(
      z.object({
        idContest: z.string(),
        idIdeas: z.array(z.string()),
        deleteContest: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { idContest, idIdeas, deleteContest } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idIdeas.map(async (idea) => {
            const contest = await tx.ideaToContest.findFirst({ where: { ideaId: idea } });

            if (deleteContest) {
              if (contest && contest.contestId === idContest) {
                await tx.ideaToContest.delete({
                  where: {
                    ideaId_contestId: {
                      contestId: contest?.contestId,
                      ideaId: idea
                    }
                  }
                });
              }
            } else {
              if (contest) {
                await tx.ideaToContest.update({
                  where: {
                    ideaId_contestId: {
                      contestId: contest.contestId,
                      ideaId: idea
                    }
                  },
                  data: {
                    contestId: idContest
                  }
                });
              } else {
                await tx.ideaToContest.create({
                  data: {
                    contestId: idContest,
                    ideaId: idea
                  }
                });
              }
            }
          })
        );
      });
    }),

  markAsDuplicate: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        duplicate: z.boolean(),
        createById: z.string(),
        mainIdeaId: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, duplicate, mainIdeaId } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await tx.managedSimilarIdeas.create({
          data: {
            ideaId: mainIdeaId,
            mainIdeaId: id,
            userId: ctx.session.user.id
          }
        });
        await tx.idea.update({
          data: {
            reportDuplicate: duplicate
          },
          where: {
            id: mainIdeaId
          }
        });
      });
    })
});
