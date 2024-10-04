import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/server/db';
import { sendNotificationsMonth } from '@/utils/notifications/createNotificarionsMonthUsersAndExpertWleeky';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { startOfDay, endOfDay } from 'date-fns';

function getPeriod() {
  const currentDate = new Date();
  const startOfPeriod = startOfDay(currentDate);
  const endOfPeriod = endOfDay(currentDate);

  return { startOfPeriod, endOfPeriod };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const notificationExpert = await prisma.notification.findFirst({
      where: {
        code: 'ExpertWeekly'
      },
      include: { info: true }
    });

    const config = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
    const { startOfPeriod, endOfPeriod } = getPeriod();

    const existingNotification = await prisma.notificationUser.findFirst({
      where: {
        notification: {
          code: 'ExpertWeekly'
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
    const lastWeeklyStartDate = new Date(now);
    lastWeeklyStartDate.setDate(now.getDate() - 7);

    const users = await prisma.user.findMany({
      where: {
        confirmed: true,
        anonymous: false,
        isBlocked: false,
        role: {
          name: 'EXPERT'
        }
      },
      include: {
        categories: {
          include: {
            ideas: {
              where: {
                NOT: {
                  ideaToContest: {
                    some: {}
                  }
                },
                createdAt: {
                  gte: lastWeeklyStartDate,
                  lte: now
                }
              },
              include: {
                comments: {
                  where: {
                    createdAt: {
                      gte: lastWeeklyStartDate,
                      lte: now
                    },
                    type: 'IDEA',
                    active: true,
                    isContribution: false
                  }
                },
                HistoricVoted: {
                  where: {
                    createdAt: {
                      gte: lastWeeklyStartDate,
                      lte: now
                    }
                  }
                }
              }
            }
          }
        },
        contests: {
          include: {
            ideas: {
              where: {
                idea: {
                  createdAt: {
                    gte: lastWeeklyStartDate,
                    lte: now
                  }
                }
              },
              include: {
                idea: {
                  include: {
                    comments: {
                      where: {
                        createdAt: {
                          gte: lastWeeklyStartDate,
                          lte: now
                        },
                        isContribution: false
                      }
                    },
                    HistoricVoted: {
                      where: {
                        createdAt: {
                          gte: lastWeeklyStartDate,
                          lte: now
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

    const expertsData = users.map((userExpert) => {
      return {
        userId: userExpert.id,
        ideasCategory: userExpert.categories.reduce((acc, category) => acc + category.ideas.length, 0),
        commentsCategory: userExpert.categories.reduce((acc, category) => {
          return acc + category.ideas.reduce((commentsAcc, idea) => commentsAcc + idea.comments.length, 0);
        }, 0),
        votedCategory: userExpert.categories.reduce((acc, category) => {
          return acc + category.ideas.reduce((voteAcc, idea) => voteAcc + idea.HistoricVoted.length, 0);
        }, 0),
        ideasContest: userExpert.contests.reduce((acc, contest) => acc + contest.ideas.length, 0),
        commentsContest: userExpert.contests.reduce((acc, contest) => {
          return acc + contest.ideas.reduce((commentsAcc, ideaWrapper) => commentsAcc + ideaWrapper.idea.comments.length, 0);
        }, 0),
        votedContest: userExpert.contests.reduce((acc, contest) => {
          return acc + contest.ideas.reduce((voteAcc, ideaWrapper) => voteAcc + ideaWrapper.idea.HistoricVoted.length, 0);
        }, 0)
      };
    });

    const sendDateDefault = new Date();
    sendDateDefault.setMinutes(sendDateDefault.getMinutes() - 10);

    await prisma.$transaction(async (tx) => {
      await sendNotificationsMonth({
        tx: tx,
        users: users,
        isExpert: true,
        ExpertUsers: expertsData,
        settings: config,
        notificationExpert,
        sendDate: sendDateDefault
      });
    });

    res.status(200).json({ success: true, message: 'Notificaciones enviadas' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
}
