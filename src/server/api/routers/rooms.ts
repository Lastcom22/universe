import { createTRPCRouter, protectedProcedure, protectedProcedureAdmin } from '@/server/api/trpc';
import { z } from 'zod';
import { RoleName, RoomAccess } from '@prisma/client';
import createObjectLog from '@/utils/logs/createObjectLog';
import createNotification from '@/utils/notifications/createNotifications';
import { nullifyPassword } from '@/utils/excludePassword';

export const roomRouter = createTRPCRouter({
  getAllMass: protectedProcedureAdmin.query(({ ctx }) => {
    return ctx.prisma.room.findMany({
      where: {
        active: true
      },
      select: {
        id: true,
        roomInfo: true
      }
    });
  }),
  getAll: protectedProcedure
    .input(
      z.object({
        take: z.number().optional(),
        skip: z.number().optional(),
        filter: z.enum([RoomAccess.DIRECT, RoomAccess.INVITATION, RoomAccess.PETITION]).optional()
      })
    )
    .query(({ ctx, input }) => {
      const isAdmin = ctx.session.user.role?.name === 'ADMIN';
      return ctx.prisma.$transaction([
        ctx.prisma.room.findMany({
          where: {
            AND: [
              { access: input.filter },
              { active: true },
              ...(!isAdmin ? [{ OR: [{ secret: false }, { users: { some: { id: ctx.session.user.id } } }] }] : [])
            ]
          },
          take: input.take ?? 100,
          skip: input.skip ?? 0,
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            roomInfo: true,
            _count: {
              select: {
                ideas: {
                  where: {
                    active: true,
                    state: 'PUBLISHED'
                  }
                }
              }
            },
            roomInvitations: {
              where: {
                managed: false,
                userId: ctx.session.user.id
              },
              include: {
                user: {
                  select: {
                    id: true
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
              where: {
                active: true
              },
              select: {
                id: true
              }
            }
          }
        }),
        ctx.prisma.room.count({
          where: {
            AND: [
              { access: input.filter },
              { active: true },
              ...(!isAdmin ? [{ OR: [{ secret: false }, { users: { some: { id: ctx.session.user.id } } }] }] : [])
            ]
          }
        })
      ]);
    }),

  getRoomAnalyticsActive: protectedProcedureAdmin
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.room.findMany({
        where: {
          active: true,
          ideas: {
            some: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            }
          }
        },
        select: {
          id: true,
          roomInfo: {
            select: {
              languageId: true,
              name: true
            }
          }
        }
      });
    }),

  get: protectedProcedure
    .input(z.object({ id: z.string(), take: z.number().optional(), skip: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      let whereCondition = {};

      if (ctx.session.user.role && ctx.session.user.role.name === RoleName.ADMIN) {
        whereCondition = {
          id: input.id
        };
      } else {
        whereCondition = {
          id: input.id,
          OR: [
            {
              users: {
                some: {
                  id: ctx.session.user.id
                }
              }
            },
            {
              access: 'DIRECT'
            }
          ]
        };
      }

      const additionalAndConditionsIdea = [];

      if (!(ctx.session.user.role && ctx.session.user.role.name === RoleName.ADMIN)) {
        additionalAndConditionsIdea.push(
          {
            OR: [{ bagId: null }, { bag: { ideavisible: true } }]
          },
          {
            OR: [{ status: { hideIdeas: false } }, ...(ctx.session.user ? [{ authors: { some: { id: ctx.session?.user.id } } }] : [])]
          },
          {
            OR: [
              { ideaToContest: { every: { contest: { privateIdeation: false } } } },
              ...(ctx.session.user ? [{ authors: { some: { id: ctx.session?.user.id } } }] : [])
            ]
          }
        );
      }
      const result = await ctx.prisma.room.findFirstOrThrow({
        where: whereCondition,
        include: {
          categories: true,
          roomInfo: true,
          _count: {
            select: {
              users: true,
              ideas: {
                where: {
                  active: true,
                  state: 'PUBLISHED'
                }
              }
            }
          },
          ideas: {
            take: input?.take ?? 10,
            skip: input?.skip ?? 0,
            where: {
              active: true,
              state: 'PUBLISHED',
              ...(additionalAndConditionsIdea.length > 0 && { AND: additionalAndConditionsIdea })
            },
            include: {
              attachments: true,
              authors: true,
              createdBy: {
                include: {
                  details: true
                }
              },
              tag: true,
              bag: true,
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
          },
          users: {
            take: 3,
            orderBy: {
              createdAt: 'desc'
            },
            include: {
              ideas: {
                where: {
                  active: true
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
            }
          }, //
          contest: {
            where: {
              active: true
            },
            include: {
              contestInfo: true
            }
          }
        }
      });

      result.ideas.forEach((idea) => {
        idea.createdBy = nullifyPassword(idea.createdBy);
        idea.authors.forEach((au) => {
          nullifyPassword(au);
        });
        idea.lifeCycleHistoric.forEach((lif) => {
          lif.user = nullifyPassword(lif.user);
        });
      });
      result.users.forEach((user) => {
        nullifyPassword(user);
      });

      return result;
    }),

  getRoomsByUser: protectedProcedure
    .input(z.object({ userId: z.string(), take: z.number().optional(), skip: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      const results = await ctx.prisma.$transaction([
        ctx.prisma.room.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          where: {
            active: true,
            secret: false,
            users: {
              some: {
                id: input.userId
              }
            }
          },
          include: {
            roomInfo: true,
            _count: {
              select: {
                ideas: {
                  where: {
                    active: true,
                    state: 'PUBLISHED'
                  }
                }
              }
            },
            roomInvitations: {
              where: {
                managed: false,
                userId: ctx.session.user.id
              },
              include: {
                user: {
                  select: {
                    id: true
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
              where: {
                active: true
              },
              select: {
                id: true
              }
            }
          }
        }),
        ctx.prisma.room.count({
          where: {
            users: {
              some: {
                id: input.userId
              }
            },
            active: true
          }
        })
      ]);

      return results;
    }),

  getRoomsListUser: protectedProcedure
    .input(z.object({ id: z.string(), take: z.number().optional(), skip: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      let whereCondition = {};

      if (ctx.session.user.role && ctx.session.user.role.name === RoleName.ADMIN) {
        whereCondition = {
          id: input.id
        };
      } else {
        whereCondition = {
          id: input.id,
          OR: [
            {
              users: {
                some: {
                  id: ctx.session.user.id
                }
              }
            },
            {
              access: 'DIRECT'
            }
          ]
        };
      }

      const roomWithUsers = await ctx.prisma.room.findFirstOrThrow({
        where: whereCondition,
        select: {
          access: true,
          users: {
            take: input?.take ?? 5,
            skip: input?.skip ?? 0,
            select: {
              id: true,
              name: true,
              image: true,
              createdAt: true,
              details: {
                select: {
                  firstLastName: true,
                  secondLastName: true,
                  firstName: true,
                  image: true,
                  cities: {
                    select: {
                      name: true,
                      Countries: true
                    }
                  }
                }
              }
            }
          }
        }
      });
      const totalUsersCount = await ctx.prisma.user.count({
        where: {
          rooms: {
            some: {
              id: input.id
            }
          }
        }
      });

      return {
        access: roomWithUsers?.access,
        users: roomWithUsers?.users,
        totalUsersCount
      };
    }),
  create: protectedProcedureAdmin
    .input(
      z.object({
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              publicDescription: z.string().optional()
            })
          })
        ),
        image: z.string().optional(),
        freeIdeation: z.boolean().optional(),
        withoutExtrafields: z.boolean().optional(),
        secret: z.boolean(),
        contestId: z.string().optional(),
        categories: z.array(z.string()),
        access: z.enum([RoomAccess.DIRECT, RoomAccess.PETITION, RoomAccess.INVITATION])
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { categories, languagesInfo, ...data } = input;

      const room = {
        ...data,
        categories: {
          connect: categories.map((c) => ({ id: c }))
        },
        roomInfo: {
          createMany: {
            data: languagesInfo.map((lang) => {
              return {
                languageId: lang.languageId,
                name: lang.info.name || '',
                description: lang.info.description || '',
                publicDescription: lang.info.publicDescription || ''
              };
            })
          }
        }
      };
      return ctx.prisma.$transaction(async (tx) => {
        const createdRoom = await tx.room.create({ data: room, include: { roomInfo: true } });
        const sendDateDefault = new Date();
        sendDateDefault.setMinutes(sendDateDefault.getMinutes() + 10);
        await createObjectLog({
          tx: tx,
          oldFields: '',
          newFields: JSON.stringify(createdRoom),
          objectId: createdRoom.id,
          objectType: 'Room',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));
        return createdRoom;
      });
    }),
  update: protectedProcedureAdmin
    .input(
      z.object({
        languagesInfo: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              publicDescription: z.string().optional()
            })
          })
        ),
        image: z.string().optional(),
        deleteImage: z.boolean(),
        secret: z.boolean(),
        freeIdeation: z.boolean().optional(),
        withoutExtrafields: z.boolean().optional(),
        contestId: z.string().optional(),
        listToDeleteCategories: z.array(z.string()),
        listToAddCategories: z.array(z.string()),
        access: z.enum([RoomAccess.DIRECT, RoomAccess.PETITION, RoomAccess.INVITATION]),
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { listToDeleteCategories, listToAddCategories, languagesInfo, id, image, deleteImage, ...data } = input;

      const room = {
        ...data,
        ...(deleteImage ? { image: null } : {}),
        ...(image ? { image: image } : {}),
        categories: {
          connect: listToAddCategories.map((c) => ({ id: c })),
          disconnect: listToDeleteCategories.map((c) => ({ id: c }))
        },
        roomInfo: {
          createMany: {
            data: languagesInfo.map((lang) => {
              return {
                languageId: lang.languageId,
                name: lang.info.name || '',
                description: lang.info.description || '',
                publicDescription: lang.info.publicDescription || ''
              };
            })
          }
        }
      };

      return ctx.prisma.$transaction(async (tx) => {
        const oldRoom = await tx.room.findUnique({ where: { id: id } });
        await tx.roomToLanguage.deleteMany({ where: { roomId: id } });
        const updatedRoom = await tx.room.update({ data: room, where: { id: id } });
        await createObjectLog({
          tx: tx,
          oldFields: JSON.stringify(oldRoom),
          newFields: JSON.stringify(updatedRoom),
          objectId: id,
          objectType: 'Room',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));
        return updatedRoom;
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
        const oldRoom = await tx.room.findUnique({ where: { id: input.id } });
        if (!oldRoom) return;

        await tx.room.update({
          data: {
            active: false
          },
          where: {
            id: input.id
          }
        });
      });
    }),
  addParticipants: protectedProcedureAdmin
    .input(z.object({ id: z.string(), participants: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const { participants } = input;
      return ctx.prisma.$transaction(async (tx) => {
        const room = await tx.room.findUnique({ where: { id: input.id } });
        const updatedRoom = await tx.room.update({
          data: {
            users: {
              connect: participants.map((user) => {
                return { id: user };
              })
            }
          },
          where: {
            id: input.id
          }
        });

        await createNotification({
          tx: tx,
          notificationCodes: ['AddedYouToARoom'],
          objectId: input.id,
          usersID: participants,
          ofUsers: ctx.session.user.id,
          objectType: 'room'
        });

        await createObjectLog({
          tx: tx,
          oldFields: JSON.stringify(room),
          newFields: JSON.stringify(updatedRoom),
          objectId: input.id,
          objectType: 'Room',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));
        return updatedRoom;
      });
    }),
  leaveRoom: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        user: z.string(),
        expelled: z.boolean().optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { user } = input;

      const leaveRoom = await ctx.prisma.room.update({
        data: {
          users: {
            disconnect: { id: user }
          }
        },
        where: {
          id: input.id
        }
      });

      await ctx.prisma.$transaction(async (tx) => {
        if (input.expelled) {
          await createNotification({
            tx: tx,
            notificationCodes: ['ExpelledYouFromARoom'],
            objectId: input.id,
            usersID: [user],
            ofUsers: ctx.session.user.id,
            objectType: 'room'
          });
        } else {
          const admins = await ctx.prisma.user.findMany({
            where: {
              role: {
                name: 'ADMIN'
              }
            }
          });
          const adminIds = admins.map((admins) => admins.id);

          await createNotification({
            tx: tx,
            notificationCodes: ['IAbandonedRoom'],
            objectId: input.id,
            usersID: adminIds,
            ofUsers: ctx.session.user.id,
            objectType: 'room'
          });
        }
      });

      return leaveRoom;
    }),

  deleteMass: protectedProcedureAdmin
    .input(
      z.object({
        idRooms: z.array(z.string())
      })
    )
    .mutation(({ ctx, input }) => {
      const { idRooms } = input;
      return ctx.prisma.$transaction(async (tx) => {
        await Promise.all(
          idRooms.map(async (room) => {
            await tx.room.update({
              where: {
                id: room
              },
              data: {
                active: false
              }
            });
          })
        );
      });
    }),

  addUserToRoom: protectedProcedureAdmin
    .input(
      z.object({
        id: z.string(),
        user: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { user } = input;

      const addUserRoom = await ctx.prisma.room.update({
        data: {
          users: {
            connect: { id: user }
          }
        },
        where: {
          id: input.id
        }
      });

      await ctx.prisma.$transaction(async (tx) => {
        await createNotification({
          tx: tx,
          notificationCodes: ['RoomAccessRequestAdded'],
          objectId: input.id,
          usersID: [user],
          ofUsers: ctx.session.user.id,
          objectType: 'room'
        });
      });

      return addUserRoom;
    })
});
