import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';
import { RoomAccess } from '@prisma/client';
import createObjectLog from '@/utils/logs/createObjectLog';
import createNotification from '@/utils/notifications/createNotifications';

export const roomRouter = createTRPCRouter({
  getAllMass: protectedProcedure.query(({ ctx }) => {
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
      return ctx.prisma.$transaction([
        ctx.prisma.room.findMany({
          where: { access: input.filter, active: true },
          take: input.take ?? 100,
          skip: input.skip ?? 0,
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
                managed: false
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
          where: { access: input.filter, active: true }
        })
      ]);
    }),

  getRoomAnalyticsActive: protectedProcedure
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
          createdAt: {
            gte: input?.gte,
            lte: input?.lte
          }
        },
        select: {
          id: true,
          ideas: {
            select: {
              id: true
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
    }),

  getAnalyticsRoom: protectedProcedure
    .input(
      z
        .object({
          id: z.string().optional(),
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const roomData = await ctx.prisma.room.findUniqueOrThrow({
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
      return {
        ...roomData,
        totalUsuariosActive: totalUsuariosActive.users.length,
        totalIdeas: totalUsuariosActive.ideas.length
      };
    }),

  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.room.findFirstOrThrow({
      where: {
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
      },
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
          where: {
            active: true,
            state: 'PUBLISHED',
            AND: [
              {
                OR: [{ bagId: null }, { bag: { ideavisible: true } }]
              },
              {
                OR: [{ status: { hideIdeas: false } }, ...(ctx.session ? [{ authors: { some: { id: ctx.session?.user.id } } }] : [])]
              }
            ]
          },
          include: {
            attachments: true,
            authors: true,
            createdBy: {
              include: {
                details: true
              }
            },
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
        },
        contest: {
          where: {
            active: true
          },
          include: {
            contestInfo: true,
            room: {
              include: {
                roomInfo: true
              }
            },
            ideas: {
              include: {
                idea: {
                  include: {
                    createdBy: true,
                    category: true,
                    status: true,
                    comments: true,
                    userInteractions: true,
                    valueExtraField: {
                      include: {
                        ideaExtraField: true
                      }
                    },
                    ideaToContest: {
                      include: {
                        contest: true
                      }
                    },
                    authors: true,
                    tags: true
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
        }
      }
    });
  }),
  getRoomsListUser: protectedProcedure
    .input(z.object({ id: z.string(), take: z.number().optional(), skip: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      const roomWithUsers = await ctx.prisma.room.findUnique({
        where: {
          id: input.id
        },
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
  create: protectedProcedure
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
  update: protectedProcedure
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
  delete: protectedProcedure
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
  addParticipants: protectedProcedure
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

  deleteMass: protectedProcedure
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

  addUserToRoom: protectedProcedure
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
