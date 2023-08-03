import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { ContestVisibility } from '@prisma/client';
import createObjectLog from '@/utils/logs/createObjectLog';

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
  getAll: protectedProcedure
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
    .query(({ ctx, input }) => {
      return ctx.prisma.contest.findMany({
        where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true }] },
        include: {
          contestInfo: true,
          ideas: {
            include: {
              idea: {
                include: {
                  ideaInfo: true,
                  authors: true,
                  createdBy: true,
                  comments: true,
                  category: true,
                  status: true,
                  tags: true,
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
    }),
  get: protectedProcedure.input(z.object({ id: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.contest.findUniqueOrThrow({
      where: {
        id: input.id
      },
      include: {
        contestInfo: true,
        ideas: {
          include: {
            idea: {
              include: {
                ideaInfo: true,
                authors: true,
                createdBy: true,
                comments: true,
                category: true,
                status: true,
                tags: true,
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
      return ctx.prisma.$transaction(async (tx) => {
        const contestCreated = await tx.contest.create({ data: contestWithRoom });
        await createObjectLog({
          tx: tx,
          oldFields: '',
          newFields: JSON.stringify(contestCreated),
          objectId: contestCreated.id,
          objectType: 'Contest',
          userId: ctx.session.user.id
        }).catch((err) => console.log(err));
        return contestCreated;
      });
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
        categories: z.array(z.string()),
        visibility: z.enum([ContestVisibility.PUBLIC, ContestVisibility.PRIVATE]).optional(),
        startDate: z.date(),
        voteDate: z.date().optional(),
        deliberationDate: z.date().optional(),
        endDate: z.date(),
        id: z.string()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { roomId, categories, languagesInfo, id, ...data } = input;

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
