/* eslint-disable @typescript-eslint/no-floating-promises */
import { z } from 'zod';
import addKarmaPoints from '@/utils/karma/karma-points';
import {
  createTRPCRouter,
  protectedOrPublicProcedure,
  protectedProcedure,
  protectedProcedureAdmin,
  publicProcedure
} from '@/server/api/trpc';
import createObjectLog from '@/utils/logs/createObjectLog';
import createNotification from '@/utils/notifications/createNotifications';
import { comparePasswords, generateSalt, hashPassword } from '@/utils/passwordHash/passwordUtils';
import { generateUniqueToken } from '@/utils/tokens/generateUniqueToken';
import { env } from '@/env.mjs';
import cleanUserData from '@/utils/cleanUserData';
import { groupObjetsByInterval, type DataFormatItemIdea } from '@/utils/intervalDate/analyticDate';
import { type typeObjetsItemsGeneral } from '@/components/profile/Analytics/GeneralView/GeneralView';
import type { IdeaState, User, UserDetails } from '@prisma/client';
import { nullifyPassword } from '@/utils/excludePassword';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

const zRelatedFilter = {
  some: z
    .object({
      id: z.string().optional(), //idea
      ideaToContest: z
        .object({
          some: z
            .object({
              contestId: z.string().optional()
            })
            .optional()
        })
        .optional()
    })
    .optional()
};

export const usersRouter = createTRPCRouter({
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

          if (field === 'username' && subfield === 'name') {
            return { ['name']: condition };
          } else if (field === 'confirmed' || field === 'isBlocked' || field === 'anonymous') {
            const booleanCondition = condition === 'true';
            return { [field]: booleanCondition };
          } else if (field === 'special' && subfield === 'role') {
            return {
              role: {
                name: {
                  not: 'USER'
                }
              }
            };
          } else if (field === 'country' && subfield === 'name') {
            return {
              details: {
                cities: {
                  Countries: {
                    name: condition
                  }
                }
              }
            };
          } else if (field === 'city' && subfield === 'name') {
            return {
              details: {
                cities: {
                  name: condition
                }
              }
            };
          } else if (field === 'extraField' && subfield) {
            return {
              valueExtraFields: {
                some: {
                  userExtraFieldId: subfield,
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
        [logicOperator.toUpperCase()]: whereConditions
      };

      const users = await ctx.prisma.user.findMany({
        skip: page * pageSize,
        take: pageSize,
        where: finalWhereCondition,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          role: true,
          valueExtraFields: true,
          _count: {
            select: {
              Comment: {
                where: {
                  active: true,
                  isContribution: false,
                  type: 'IDEA',
                  idea: {
                    active: true
                  }
                }
              },
              HistoricVoted: {
                where: {
                  idea: {
                    active: true
                  }
                }
              }
            }
          },
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED'
            },
            select: {
              id: true,
              totalVotes: true,
              totalComments: true
            }
          },
          categories: true,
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
      });

      const totalUser = await ctx.prisma.user.count({ where: finalWhereCondition });

      return {
        users: users.map((u) => ({
          ...u,
          totalIdeas: u.ideas.length,
          totalVoteInIdeas: u.ideas.reduce((acc, elem) => acc + elem.totalVotes, 0) ?? 0,
          totalCommentsInIdeas: u.ideas.reduce((acc, elem) => acc + elem.totalComments, 0) ?? 0
        })),
        totalUser,
        totalPages: Math.ceil(totalUser / pageSize)
      };
    }),

  getAllExportDataInAdmin: protectedProcedureAdmin
    .input(
      z.object({
        page: z.number().min(0).default(0),
        pageSize: z.number().min(1).max(1000).default(100)
      })
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize } = input;

      const users = await ctx.prisma.user.findMany({
        skip: page * pageSize,
        take: pageSize,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          role: true,
          valueExtraFields: true,
          _count: {
            select: {
              Comment: {
                where: {
                  active: true,
                  isContribution: false,
                  type: 'IDEA',
                  idea: {
                    active: true
                  }
                }
              },
              HistoricVoted: {
                where: {
                  idea: {
                    active: true
                  }
                }
              }
            }
          },
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED'
            },
            select: {
              id: true,
              ideaToContest: {
                select: {
                  contest: {
                    select: {
                      contestInfo: true
                    }
                  }
                }
              },
              totalVotes: true,
              totalComments: true,
              totalViews: true
            }
          },
          categories: true,
          contests: {
            select: {
              contestInfo: true
            }
          },
          rooms: {
            select: {
              roomInfo: true
            }
          },
          details: {
            include: {
              cities: {
                select: {
                  name: true,
                  Countries: {
                    select: {
                      name: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      const totalUser = await ctx.prisma.user.count();

      return {
        users: users.map((u) => ({
          ...u,
          totalIdeas: u.ideas.length,
          totalVoteInIdeas: u.ideas.reduce((acc, elem) => acc + elem.totalVotes, 0) ?? 0,
          totalViewInIdeas: u.ideas.reduce((acc, elem) => acc + elem.totalViews, 0) ?? 0,
          totalCommentsInIdeas: u.ideas.reduce((acc, elem) => acc + elem.totalComments, 0) ?? 0,
          contestsParticipated: [
            ...new Set(u.ideas.map((idea) => idea.ideaToContest[0]?.contest?.contestInfo[0]?.title).filter((name) => name))
          ]
        })),
        totalUser,
        totalPages: Math.ceil(totalUser / pageSize)
      };
    }),

  getAll: protectedOrPublicProcedure
    .input(
      z
        .object({
          take: z.number().optional(),
          skip: z.number().optional(),
          where: z
            .object({
              email: z.object({ in: z.array(z.string()) }).optional(),

              // Begin filter by experts
              NOT: z
                .object({
                  categories: z
                    .object({
                      none: z.object({})
                    })
                    .optional()
                })
                .optional(),
              // End filter by experts

              // Begin filter by being part of the object

              ideas: z.object(zRelatedFilter).optional(),
              createdAt: z
                .object({
                  gte: z.string().optional(), // Greater than or equal to
                  lte: z.string().optional() // Less than or equal to
                })
                .optional(),
              createdByIdea: z
                .object({
                  some: z
                    .object({
                      active: z.boolean().optional()
                    })
                    .optional()
                })
                .optional(),
              rooms: z.object({ some: z.object({ id: z.string() }).optional() }).optional(),

              OR: z
                .array(
                  z.object({
                    name: z
                      .object({
                        contains: z.string().optional(),
                        mode: z.literal('insensitive').optional()
                      })
                      .optional(),
                    email: z
                      .object({
                        contains: z.string().optional(),
                        mode: z.literal('insensitive').optional()
                      })
                      .optional(),
                    details: z
                      .object({
                        OR: z
                          .array(
                            z.object({
                              firstName: z
                                .object({
                                  contains: z.string().optional(),
                                  mode: z.literal('insensitive').optional()
                                })
                                .optional(),
                              firstLastName: z
                                .object({
                                  contains: z.string().optional(),
                                  mode: z.literal('insensitive').optional()
                                })
                                .optional()
                            })
                          )
                          .optional()
                      })
                      .optional()
                  })
                )
                .optional()
              // End filter by being part of the object

              // Begin filter by date range

              // End filter by date range
            })
            .optional(),
          sort: z
            .object({
              createdAt: z.enum(['asc', 'desc']).optional(),
              ideas: z
                .object({
                  _count: z.enum(['asc', 'desc']).optional()
                })
                .optional(),
              totalKarma: z.enum(['asc', 'desc']).optional(),
              name: z.enum(['asc', 'desc']).optional()
            })
            .optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

      const require_login = settings?.login.require_login === 'true';
      if (!ctx?.session.user && require_login) throw new Error('unauthorized');

      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
      const results = await ctx.prisma.$transaction([
        ctx.prisma.user.findMany({
          take: input?.take ?? 10000,
          skip: input?.skip ?? 0,
          orderBy: input?.sort ?? undefined,
          where: { ...input?.where, confirmed: true },
          include: {
            details: {
              include: {
                cities: {
                  include: {
                    Countries: true
                  }
                }
              }
            },
            _count: {
              select: {
                ideas: {
                  where: {
                    active: true,
                    state: 'PUBLISHED'
                  }
                }
              }
            }
          }
        }),
        ctx.prisma.user.count({ where: { ...input?.where, confirmed: true } })
      ]);

      if (isUc3m) {
        results[0].forEach((user) => {
          user.name = null;
          user.email = null;
          if (user.details) {
            user.details.firstName = null;
            user.details.secondLastName = null;
            user.details.firstLastName = null;
          }
        });
      }

      const filteredUsers = results[0].map((user) => nullifyPassword(user));

      return [filteredUsers, results[1]] as const;
    }),
  me: protectedOrPublicProcedure.query(async ({ ctx }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';

    if (!ctx.session?.user?.id) return undefined;

    const result = await ctx.prisma.user.findFirst({
      where: {
        id: ctx.session.user.id
      },
      include: {
        contests: true,
        role: true,
        details: true,
        ideas: {
          where: {
            active: true
          }
        },
        categories: {
          where: {
            active: true
          }
        }
      }
    });

    let user = result;

    if (isUc3m && result) {
      user = cleanUserData(result);
    }

    if (user) {
      user = nullifyPassword(user);
    }

    return user;
  }),

  checkUserNameAvailability: publicProcedure
    .input(
      z.object({
        userName: z.string()
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const user = await ctx.prisma.user.findFirst({
          where: {
            name: {
              equals: input.userName,
              mode: 'insensitive'
            }
          }
        });
        if (user) {
          return { available: false };
        } else {
          return { available: true };
        }
      } catch (error) {
        console.error(error);
        throw new Error('Error al verificar la disponibilidad del correo electrónico');
      }
    }),

  checkEmailAvailability: publicProcedure
    .input(
      z.object({
        email: z.string()
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const user = await ctx.prisma.user.findFirst({
          where: {
            email: {
              equals: input.email,
              mode: 'insensitive'
            }
          }
        });
        if (user) {
          return { available: false };
        } else {
          return { available: true };
        }
      } catch (error) {
        console.error(error);
        throw new Error('Error al verificar la disponibilidad del correo electrónico');
      }
    }),

  userFound: publicProcedure
    .input(
      z.object({
        email: z.string()
      })
    )
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: {
          email: input.email
        }
      });
      return user ? nullifyPassword(user) : user;
    }),

  create: publicProcedure
    .input(
      z.object({
        email: z.string(),
        password: z.string(),
        firstName: z.string().optional(),
        userName: z.string(),
        firstLastName: z.string().optional(),
        language: z.string(),
        countryId: z.string().optional(),
        cityName: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        isCityNew: z.boolean().optional(),
        cityId: z.string().optional(),
        extraFields: z
          .array(
            z.object({
              userExtraFieldId: z.string(),
              value: z.string(),
              id: z.string().optional()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      //settings
      const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
      const registration_not_allowed = settings?.login.require_register === 'false';
      if (registration_not_allowed) throw new Error('unauthorized');
      // Check if a user email already exists
      const { extraFields } = input;
      const existingUser = await ctx.prisma.user.findUnique({
        where: { email: input.email }
      });

      if (existingUser) {
        throw new Error('Email already in use');
      }

      // Hash the password
      const salt = generateSalt();

      const hashedPassword = hashPassword(input.password, salt);

      const createUser = async (cityId: string) => {
        const newUser = await ctx.prisma.user.create({
          data: {
            email: input.email,
            password: hashedPassword,
            salt: salt,
            name: input.userName,
            role: {
              connect: {
                name: 'USER'
              }
            },
            isSSO: false,
            details: {
              create: {
                firstName: input.firstName || '',
                firstLastName: input.firstLastName || '',
                language: input.language || 'ES',
                cityId: cityId || ''
              }
            }
          }
        });

        await ctx.prisma.$transaction(async (tx) => {
          extraFields?.map(async (data) => {
            await tx.valueExtraField.upsert({
              where: data.id ? { id: data.id } : { id: '' },
              update: {
                userExtraField: {
                  connect: { id: data.userExtraFieldId }
                },
                user: {
                  connect: { id: newUser.id }
                },
                value: data.value
              },
              create: {
                userExtraField: {
                  connect: { id: data.userExtraFieldId }
                },
                user: {
                  connect: { id: newUser.id }
                },
                value: data.value
              }
            });
          });

          await createNotification({
            tx: tx,
            notificationCodes: ['RegistrationConfirmation'],
            usersID: [newUser.id],
            objectType: 'user',
            objectId: newUser.id,
            ofUsers: newUser?.id
          });

          await addKarmaPoints(tx, newUser.id, 'k-new-user');
        });

        return true;
      };

      if (input.isCityNew) {
        const createCity = await ctx.prisma.cities.create({
          data: {
            name: input.cityName ?? '',
            countryId: input.countryId,
            latitude: input.latitude ?? '',
            longitude: input.longitude ?? ''
          }
        });

        return createUser(createCity.id);
      } else {
        return createUser(input.cityId ?? '');
      }
    }),

  sendNotificationValidate: publicProcedure
    .input(
      z.object({
        email: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: {
          email: input.email
        }
      });

      if (user) {
        await ctx.prisma.$transaction(async (tx) => {
          await createNotification({
            tx: tx,
            notificationCodes: ['RegistrationConfirmation'],
            usersID: [user.id],
            objectId: user.id,
            objectType: 'user',
            ofUsers: user?.id
          });
        });

        return true;
      }

      return false;
    }),

  createTokenChangePassword: publicProcedure
    .input(
      z.object({
        email: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const token = generateUniqueToken();
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 1);

        await ctx.prisma.$transaction(async (tx) => {
          const user = await ctx.prisma.user.findUnique({
            where: {
              email: input.email
            }
          });

          if (!user) throw new Error('User not Found');

          await tx.passwordResetToken.create({
            data: {
              token,
              expiresAt,
              used: false,
              userId: user.id
            }
          });

          await createNotification({
            tx,
            notificationCodes: ['ChangePasswordToken'],
            usersID: [user.id],
            token: token,
            objectId: user.id,
            objectType: 'user',
            ofUsers: user.id
          });
        });

        return true;
      } catch (error) {
        console.error(error);
        return false;
      }
    }),

  changePasswordWithToken: publicProcedure
    .input(
      z.object({
        activationAccount: z.boolean(),
        userId: z.string(),
        password: z.string(),
        token: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const now = new Date();

      await ctx.prisma.$transaction(async (tx) => {
        const newSalt = generateSalt();
        const hashedNewPassword = hashPassword(input.password, newSalt);

        if (input.activationAccount && input.userId) {
          const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

          const userActivation = await tx.user.findUnique({
            where: {
              id: input.userId
            }
          });
          if (
            userActivation &&
            !userActivation.passwordUpdatedAt &&
            settings.login.force_user_to_change_password === 'true' &&
            !userActivation.emailVerified
          ) {
            await tx.user.update({
              where: {
                id: userActivation.id
              },
              data: {
                salt: newSalt,
                password: hashedNewPassword,
                passwordUpdatedAt: now
              }
            });
            return true;
          } else {
            throw new Error('Error');
          }
        }

        const tokenChangePassWord =
          input.token && input.userId
            ? await tx.passwordResetToken.findFirst({
                where: {
                  token: input.token,
                  userId: input.userId,
                  used: false,
                  expiresAt: {
                    gt: new Date()
                  }
                }
              })
            : undefined;

        if (tokenChangePassWord) {
          await tx.user.update({
            where: {
              id: input.userId
            },
            data: {
              salt: newSalt,
              password: hashedNewPassword,
              passwordUpdatedAt: now
            }
          });

          await tx.passwordResetToken.update({
            where: {
              token: input.token
            },
            data: {
              used: true
            }
          });
          return true;
        } else {
          throw new Error('Error');
        }
      });
    }),

  changePasswordInProfile: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        currentPassword: z.string(),
        newPassword: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if the user exists
      const now = new Date();
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId }
      });

      if (!user || !user.salt) {
        throw new Error('User not found');
      }

      // Verify current password only if user is not null
      const salt = user.salt;
      if (user.password !== null) {
        const isCurrentPasswordValid = comparePasswords(input.currentPassword, user.password, salt);

        if (!isCurrentPasswordValid) {
          throw new Error('Current password is incorrect');
        }
      } else {
        throw new Error('User password is null'); // Handle this case appropriately
      }

      const newSalt = generateSalt();
      // Hash the new password
      const hashedNewPassword = hashPassword(input.newPassword, newSalt);

      // Update the user's password
      const updatedUser = await ctx.prisma.user.update({
        where: { id: input.userId },
        data: {
          password: hashedNewPassword,
          salt: newSalt,
          passwordUpdatedAt: now
        }
      });

      return updatedUser ? nullifyPassword(updatedUser) : updatedUser;
    }),

  get: protectedOrPublicProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const result = await ctx.prisma.user.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        contests: {
          include: {
            contestInfo: true
          }
        },
        details: {
          include: {
            cities: {
              include: {
                Countries: true
              }
            }
          }
        },
        categories: {
          where: {
            active: true
          }
        }
      }
    });
    if (isUc3m) {
      result.name = null;
      result.email = null;
      if (result.details) {
        result.details.firstName = null;
        result.details.firstLastName = null;
        result.details.secondLastName = null;
      }
    }
    return result ? nullifyPassword(result) : result;
  }),

  getUsersWithIdeas: protectedOrPublicProcedure.query(async ({ ctx }) => {
    const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';
    const usersWithIdeas = await ctx.prisma.user.findMany({
      take: 10,
      where: {
        ideas: {
          some: {
            active: true
          }
        },
        isBlocked: false
      },
      orderBy: {
        totalKarma: 'desc'
      },
      include: {
        details: {
          include: {
            cities: true
          }
        },
        _count: {
          select: {
            ideas: {
              where: {
                active: true,
                state: 'PUBLISHED'
              }
            }
          }
        }
      }
    });

    if (isUc3m) {
      usersWithIdeas.forEach((us) => {
        us.name = null;
        us.email = null;
        if (us.details) {
          us.details.firstLastName = null;
          us.details.secondLastName = null;
          us.details.firstName = null;
        }
      });
    }

    const filteredUsers = usersWithIdeas.map((user) => nullifyPassword(user));

    return filteredUsers;
  }),

  userWithIdeasEvolved: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userWithIdea = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          ideas: {
            some: {
              AND: [
                {
                  active: true,
                  state: 'PUBLISHED',
                  createdAt: {
                    gte: input?.gte,
                    lte: input?.lte
                  }
                },
                {
                  status: {
                    LifeCycleGroup: {
                      order: {
                        gt: 0
                      }
                    }
                  }
                }
              ]
            }
          }
        },
        include: {
          ideas: {
            where: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              },
              status: {
                LifeCycleGroup: {
                  order: {
                    gt: 0
                  }
                }
              }
            }
          },
          details: {
            include: {
              cities: {
                include: {
                  Countries: true
                }
              }
            }
          }
        },
        orderBy: {
          ideas: {
            _count: 'desc'
          }
        }
      });

      return userWithIdea;
    }),

  userWithIdeas: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userWithIdea = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          ideas: {
            some: {
              active: true,
              state: 'PUBLISHED',
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          }
        },
        include: {
          ideas: {
            where: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          },
          details: {
            include: {
              cities: {
                include: {
                  Countries: true
                }
              }
            }
          }
        },
        orderBy: {
          ideas: {
            _count: 'desc'
          }
        }
      });

      return userWithIdea;
    }),

  userToKarma: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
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
              cities: {
                include: {
                  Countries: true
                }
              }
            }
          }
        },
        orderBy: {
          karmaHistoric: {
            _count: 'desc'
          }
        }
      });

      return userToKarma;
    }),

  //IdeasOutActivity

  userToKrmaByIdeasOutActivity: protectedProcedureAdmin
    .input(
      z
        .object({
          idIdeas: z.array(z.string()),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                id: {
                  in: input?.idIdeas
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
                  in: input?.idIdeas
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

      return userToKarma;
    }),

  //karmaToContest

  userToKrmaByContest: protectedProcedureAdmin
    .input(
      z
        .object({
          idContest: z.string().optional(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                ideaToContest: {
                  some: {
                    contestId: input?.idContest
                  }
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
                ideaToContest: {
                  some: {
                    contestId: input?.idContest
                  }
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

      return userToKarma;
    }),

  //karmaToCategory
  userToKrmaByCategory: protectedProcedureAdmin
    .input(
      z
        .object({
          idCategory: z.string().optional(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                categoryId: input?.idCategory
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
                categoryId: input?.idCategory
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

      return userToKarma;
    }),

  //KarmaToBag

  //karmaToCategory
  userToKarmaByBag: protectedProcedureAdmin
    .input(
      z
        .object({
          idBag: z.string().optional(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                bagId: input?.idBag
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
                bagId: input?.idBag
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

      return userToKarma;
    }),

  //KarmaToroom

  userToKrmaByRoom: protectedProcedureAdmin
    .input(
      z
        .object({
          idRoom: z.string().optional(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const userToKarma = await ctx.prisma.user.findMany({
        take: 10,
        where: {
          karmaHistoric: {
            some: {
              origin: {
                active: true,
                state: 'PUBLISHED',
                roomId: input?.idRoom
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
                roomId: input?.idRoom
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

      return userToKarma;
    }),

  allUserDataAnalyticsGeneral: protectedProcedureAdmin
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
      const result = await ctx.prisma.user.findMany({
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

      const dateStartWithTime = `${input?.dateStart ?? ''}T00:00:00`;
      const DateEnd = new Date(`${input?.dateEnd ?? ''}T23:59:59`);

      const DateStart = new Date(dateStartWithTime);

      const { ObjetsItems: ObjetUser }: { ObjetsItems: typeObjetsItemsGeneral; dataFormat: DataFormatItemIdea[]; interval: string } =
        groupObjetsByInterval(result, DateStart, DateEnd) as {
          ObjetsItems: typeObjetsItemsGeneral;
          dataFormat: DataFormatItemIdea[];
          interval: string;
        };

      const labelUser = Object.keys(ObjetUser);
      const dataValuesUser = labelUser.map((label) => ObjetUser[label]?.length || 0);

      return {
        labelUser,
        dataValuesUser,
        userCount: result.length
      };
    }),

  userExpertAnalytics: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const usersInRawData = await ctx.prisma.user.findMany({
        include: {
          contests: {
            where: {
              active: true
            },
            include: {
              ideas: {
                where: {
                  idea: {
                    active: true,
                    createdAt: {
                      gte: input?.gte,
                      lte: input?.lte
                    }
                  }
                },
                include: {
                  idea: {
                    include: {
                      status: {
                        include: {
                          LifeCycleGroup: true
                        }
                      },
                      revisions: true
                    }
                  }
                }
              }
            }
          },
          categories: {
            include: {
              ideas: {
                where: {
                  active: true,
                  NOT: {
                    ideaToContest: {
                      some: {}
                    }
                  },
                  createdAt: {
                    gte: input?.gte,
                    lte: input?.lte
                  }
                },
                include: {
                  status: {
                    include: {
                      LifeCycleGroup: true
                    }
                  },
                  revisions: true
                }
              }
            }
          },
          ideaLogs: {
            orderBy: {
              date: 'desc'
            }
          }
        }
      });

      const userExperts = usersInRawData.filter((user) => user.categories.length > 0);

      return userExperts;
    }),

  addPoints: protectedProcedureAdmin.input(z.object({ id: z.string(), type: z.string() })).mutation(({ ctx, input }) => {
    const { id, type } = input;
    return ctx.prisma.$transaction(async (tx) => {
      await addKarmaPoints(tx, id, type);
    });
  }),

  updateMass: protectedProcedureAdmin
    .input(
      z.object({
        idRoom: z.string(),
        idUsers: z.array(z.string()),
        deleteInRoom: z.boolean()
      })
    )
    .mutation(({ ctx, input }) => {
      const { idRoom, idUsers, deleteInRoom } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idUsers.map(async (user) => {
            if (deleteInRoom) {
              await tx.user.update({
                where: {
                  id: user
                },
                data: {
                  rooms: {
                    disconnect: {
                      id: idRoom
                    }
                  }
                }
              });
            } else {
              await tx.user.update({
                where: {
                  id: user
                },
                data: {
                  rooms: {
                    connect: {
                      id: idRoom
                    }
                  }
                }
              });
            }
          })
        );
      });
    }),

  anonymous: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        lasName: z.string(),
        userName: z.string(),
        name: z.string(),
        email: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
          where: {
            id: input.id
          },
          data: {
            email: input.email,
            name: input.userName,
            anonymous: true,
            image: null,
            isBlocked: true
          },
          include: {
            details: true
          }
        });

        if (user?.details) {
          await tx.userDetails.update({
            where: {
              userId: user?.id
            },
            data: {
              firstLastName: input.lasName,
              firstName: input.name,

              secondLastName: null
            }
          });
        }
      });
    }),

  getFollower: protectedOrPublicProcedure
    .input(
      z.object({
        take: z.number().optional(),
        skip: z.number().optional(),
        userId: z.string(),
        flag: z.enum(['following', 'followers'])
      })
    )
    .query(async ({ ctx, input }) => {
      const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';

      const whereCondition = input.flag === 'following' ? { followingId: input.userId } : { followerId: input.userId };

      const includeCondition =
        input.flag === 'following'
          ? {
              follower: {
                include: {
                  details: {
                    include: {
                      cities: {
                        include: {
                          Countries: true
                        }
                      }
                    }
                  },
                  _count: {
                    select: {
                      ideas: {
                        where: {
                          active: true,
                          state: 'PUBLISHED' as IdeaState
                        }
                      }
                    }
                  }
                }
              }
            }
          : {
              following: {
                include: {
                  details: {
                    include: {
                      cities: {
                        include: {
                          Countries: true
                        }
                      }
                    }
                  },
                  _count: {
                    select: {
                      ideas: {
                        where: {
                          active: true,
                          state: 'PUBLISHED' as IdeaState
                        }
                      }
                    }
                  }
                }
              }
            };

      const results = await ctx.prisma.$transaction([
        ctx.prisma.follows.findMany({
          take: input?.take ?? 10000,
          skip: input?.skip ?? 0,
          where: whereCondition,
          include: includeCondition
        }),
        ctx.prisma.follows.count({
          where: whereCondition
        })
      ]);

      if (isUc3m) {
        results[0].forEach((user) => {
          const userDetails =
            input.flag === 'followers'
              ? ((user as unknown as User & { following: User & { details: UserDetails } }).following as User & { details: UserDetails })
              : ((user as unknown as User & { follower: User & { details: UserDetails } }).follower as User & { details: UserDetails });
          userDetails.name = null;
          userDetails.email = null;
          if (userDetails.details) {
            userDetails.details.firstName = null;
            userDetails.details.secondLastName = null;
            userDetails.details.firstLastName = null;
          }
        });
      }

      const filteredUsers = results[0].map((user) => nullifyPassword(user as unknown as User));

      return [filteredUsers, results[1]] as const;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        email: z.string().optional(),
        deleteCategory: z.array(z.string()).optional(),
        deleteContest: z.array(z.string()).optional(),
        extraFields: z
          .array(
            z.object({
              userId: z.string(),
              userExtraFieldId: z.string(),
              value: z.string(),
              id: z.string().optional()
            })
          )
          .optional(),
        isBlocked: z.boolean().optional(),
        anonymous: z.boolean().optional(),
        roleId: z.string().optional(),
        categories: z.array(z.object({ id: z.string(), label: z.string() })).optional(),
        contest: z.array(z.object({ id: z.string(), label: z.string() })).optional(),
        details: z
          .object({
            firstName: z.string().optional(),
            firstLastName: z.string().optional(),
            secondLastName: z.string().optional(),
            cityId: z.string().optional(),
            language: z.string().optional()
          })
          .optional()
      })
    )
    .mutation(({ ctx, input }) => {
      const { id, details, deleteCategory, deleteContest, categories, contest, extraFields, ...data } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({ where: { id: input.id } });

        if (user?.id !== ctx.session.user.id && ctx.session.user.role?.name !== 'ADMIN') throw new Error('Error');

        extraFields?.map(async (data) => {
          await tx.valueExtraField.upsert({
            where: data.id ? { id: data.id } : { id: '' },
            update: {
              userExtraField: {
                connect: { id: data.userExtraFieldId }
              },
              user: {
                connect: { id: data.userId }
              },
              value: data.value
            },
            create: {
              userExtraField: {
                connect: { id: data.userExtraFieldId }
              },
              user: {
                connect: { id: data.userId }
              },
              value: data.value
            }
          });
        });
        const userUpdated = await tx.user.update({
          data: {
            ...data,
            ...(details
              ? {
                  details: {
                    upsert: {
                      create: details,
                      update: details
                    }
                  }
                }
              : {}),
            ...(categories
              ? {
                  categories: {
                    connect: categories.map((c) => ({ id: c.id }))
                  }
                }
              : {}),
            ...(contest
              ? {
                  contests: {
                    connect: contest.map((c) => ({ id: c.id }))
                  }
                }
              : {}),
            ...(deleteCategory && deleteCategory?.length > 0
              ? {
                  categories: {
                    disconnect: deleteCategory.map((c) => {
                      return { id: c };
                    })
                  }
                }
              : {}),
            ...(deleteContest && deleteContest?.length > 0
              ? {
                  contests: {
                    disconnect: deleteContest.map((c) => {
                      return { id: c };
                    })
                  }
                }
              : {})
          },
          where: {
            id
          }
        });

        await createObjectLog({
          tx: tx,
          oldFields: JSON.stringify(user),
          newFields: JSON.stringify(userUpdated),
          objectId: input.id,
          objectType: 'User',
          userId: ctx.session.user.id
        });
        return userUpdated ? nullifyPassword(userUpdated) : userUpdated;
      });
    }),
  isAuthorized: protectedProcedure
    .input(
      z.object({
        permissionIdentifier: z.string()
      })
    )
    .query(({ ctx, input }) => {
      const { permissionIdentifier } = input;
      return ctx.prisma.user
        .findFirst({
          where: {
            id: ctx.session.user.id,
            OR: [
              {
                permissions: {
                  some: {
                    identifier: permissionIdentifier
                  }
                }
              },
              {
                role: {
                  permissions: {
                    some: {
                      identifier: permissionIdentifier
                    }
                  }
                }
              }
            ]
          }
        })
        .then((val) => {
          return !!val;
        });
    })
});
