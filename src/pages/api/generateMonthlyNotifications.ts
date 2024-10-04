import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import { sendNotificationsMonth } from '@/utils/notifications/createNotificarionsMonthUsersAndExpertWleeky';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { startOfDay, endOfDay } from 'date-fns';
import type { Prisma } from '@prisma/client';

type communitySummary = {
  comments: number;
  voted: number;
  ideas: number;
  evaluations: number;
};

function getPeriod() {
  const currentDate = new Date();
  const startOfPeriod = startOfDay(currentDate);
  const endOfPeriod = endOfDay(currentDate);

  return { startOfPeriod, endOfPeriod };
}

async function getCommunitySummary(lastMonthStartDate: Date, now: Date, tx: Prisma.TransactionClient) {
  const communityVotes = await tx.historicVoted.findMany({
    where: {
      createdAt: {
        gte: lastMonthStartDate,
        lte: now
      }
    },
    select: {
      id: true
    }
  });

  const communityComment = await tx.comment.findMany({
    where: {
      active: true,
      isContribution: false,
      type: 'IDEA',
      createdAt: {
        gte: lastMonthStartDate,
        lte: now
      }
    },
    select: {
      id: true
    }
  });

  const communityIdeas = await tx.idea.findMany({
    where: {
      createdAt: {
        gte: lastMonthStartDate,
        lte: now
      },
      state: 'PUBLISHED'
    },
    select: {
      id: true
    }
  });

  const uniqueIdeaIds = new Set<string>();

  const evaluationsExpert = await tx.expertAnswer.findMany({
    where: {
      createdAt: {
        gte: lastMonthStartDate,
        lte: now
      }
    },
    select: {
      ideaId: true
    }
  });

  evaluationsExpert.forEach((evaluation) => {
    uniqueIdeaIds.add(evaluation.ideaId);
  });

  const uniqueIdeasCount = uniqueIdeaIds.size;

  const communitySummary: communitySummary = {
    comments: communityComment.length,
    voted: communityVotes.length,
    ideas: communityIdeas.length,
    evaluations: uniqueIdeasCount
  };
  return communitySummary;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const notificationActivity = await prisma.notification.findFirst({
      where: {
        code: 'NotificationMonth',
        active: true
      },
      include: { info: true }
    });

    const notificationWithoutActivity = await prisma.notification.findFirst({
      where: {
        code: 'NotificationWithoutActivity',
        active: true
      },
      include: { info: true }
    });

    const config = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
    const frequency = config.settings.frequency_notification_with_activity as 'weekly' | 'monthly';

    const { startOfPeriod, endOfPeriod } = getPeriod();

    const existingNotification = await prisma.notificationUser.findFirst({
      where: {
        notification: {
          code: {
            in: ['NotificationWithoutActivity', 'NotificationMonth']
          }
        },
        createdAt: {
          gte: startOfPeriod,
          lt: endOfPeriod
        }
      }
    });

    if (existingNotification) {
      return res.status(200).json({ success: true, message: 'Ya fueron enviadas' });
    }

    const now = new Date();
    const lastMonthStartDate = new Date(now);
    if (frequency === 'weekly') {
      lastMonthStartDate.setDate(now.getDate() - 7);
    } else {
      lastMonthStartDate.setMonth(now.getMonth() - 1);
    }

    const allDataCommunity = await getCommunitySummary(lastMonthStartDate, now, prisma);

    const users = await prisma.user.findMany({
      where: {
        confirmed: true,
        anonymous: false,
        isBlocked: false
      },

      include: {
        details: true,
        HistoricVoted: {
          where: {
            createdAt: {
              gte: lastMonthStartDate,
              lte: now
            }
          }
        },
        Comment: {
          where: {
            createdAt: {
              gte: lastMonthStartDate,
              lte: now
            },
            isContribution: false
          }
        },
        karmaHistoric: {
          where: {
            createdAt: {
              gte: lastMonthStartDate,
              lte: now
            }
          },
          include: {
            karma: true
          }
        },
        ideas: {
          where: {
            active: true,
            createdAt: {
              gte: lastMonthStartDate,
              lte: now
            }
          },
          include: {
            HistoricVoted: {
              where: {
                createdAt: {
                  gte: lastMonthStartDate,
                  lte: now
                }
              }
            },
            comments: {
              where: {
                createdAt: {
                  gte: lastMonthStartDate,
                  lte: now
                },
                isContribution: false,
                type: 'IDEA',
                active: true
              }
            }
          }
        }
      }
    });

    const sendDateDefault = new Date();
    sendDateDefault.setMinutes(sendDateDefault.getMinutes() - 10);

    await prisma.$transaction(async (tx) => {
      await sendNotificationsMonth({
        tx: tx,
        users: users,
        settings: config,
        notificationWithoutActivity,
        notificationActivity,
        communitySummary: allDataCommunity,
        sendDate: sendDateDefault
      });
    });

    res.status(200).json({ success: true, message: 'Notificaciones enviadas' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
}
