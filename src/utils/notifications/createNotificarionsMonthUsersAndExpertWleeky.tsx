import type {
  User,
  Prisma,
  HistoricVoted,
  Comment,
  UserToKarma,
  Idea,
  Notification,
  UserDetails,
  NotificationToLanguage,
  Karma
} from '@prisma/client';
import { replace } from '@/utils/replace';
import { env } from '@/env.mjs';
import NameUser from '../formatUserName/nameFormat';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';

type communitySummary = {
  comments: number;
  voted: number;
  ideas: number;
  evaluations: number;
};

type ExpertUser = {
  commentsCategory: number;
  votedCategory: number;
  ideasCategory: number;

  commentsContest: number;
  votedContest: number;
  ideasContest: number;
};

type UserProps = User & {
  HistoricVoted?: HistoricVoted[];
  Comment?: Comment[];
  karmaHistoric?: (UserToKarma & { karma: Karma })[];
  ideas?: (Idea & { HistoricVoted: HistoricVoted[]; comments: Comment[] })[];
  details?: UserDetails | null;
};

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const replaceNotificationInfo = ({
  ideaToUser,
  commentToUser,
  votedToUser,
  karmaToUser,
  nameServer,
  communitySummary,
  ExpertUser,
  defaultEmailText,
  defaultLink,
  defaultSubject,
  defaultText,
  commentsReceived,
  votesReceived,
  languageAbbr,
  userName
}: {
  communitySummary?: communitySummary;
  ExpertUser?: ExpertUser;
  commentsReceived: number;
  votesReceived: number;
  ideaToUser: number;
  karmaToUser: number;
  commentToUser: number;
  languageAbbr: string;
  votedToUser: number;
  defaultText: string;
  defaultEmailText: string;
  defaultSubject: string;
  defaultLink: string;
  nameServer: string;
  userName: string;
}) => {
  const lastMonthDate = new Date();
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);

  const lastMonth = lastMonthDate.toLocaleString(languageAbbr.toLowerCase(), { month: 'long' });

  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%ideas', final: `<b>${communitySummary?.ideas ?? 0}</b>` },
      { initial: '%votes', final: `<b>${communitySummary?.voted ?? 0}</b>` },
      { initial: '%comments', final: `<b>${communitySummary?.comments ?? 0}</b>` },
      { initial: '%evaluations', final: `<b>${communitySummary?.evaluations ?? 0}</b>` },
      { initial: '%ideaToUser', final: `<b>${ideaToUser}</b>` },
      { initial: '%server', final: nameServer },
      { initial: '%user', final: userName },
      { initial: '%month', final: lastMonth },
      { initial: '%karmaToUser', final: `<b>${karmaToUser}</b>` },
      { initial: '%commentToUser', final: `<b>${commentToUser}</b>` },
      { initial: '%votedToUser', final: `<b>${votedToUser}</b>` },
      { initial: '%voteReceived', final: `<b>${votesReceived}</b>` },
      { initial: '%commentReceived', final: `<b>${commentsReceived}</b>` },

      { initial: '%expertCategoryIdeas', final: `<b>${ExpertUser?.ideasCategory ?? 0}</b>` },
      { initial: '%expertCategoryComments', final: `<b>${ExpertUser?.commentsCategory ?? 0}</b>` },
      { initial: '%expertCategoryvotes', final: `<b>${ExpertUser?.votedCategory ?? 0}</b>` },
      { initial: '%expertContestIdeas', final: `<b>${ExpertUser?.ideasContest ?? 0}</b>` },
      { initial: '%expertContestComments', final: `<b>${ExpertUser?.commentsContest ?? 0}</b>` },
      { initial: '%expertContestvotes', final: `<b>${ExpertUser?.votedContest ?? 0}</b>` }
    ])
  );
};

const sendNotificationsMonth = async ({
  communitySummary,
  ExpertUser,
  user,
  notification,
  tx,
  sendDate
}: {
  communitySummary?: communitySummary;
  ExpertUser?: ExpertUser;
  user: UserProps | null;
  notification: Notification & { info: NotificationToLanguage[] };
  tx: Prisma.TransactionClient;
  sendDate: Date;
}) => {
  if (!notification || !user) {
    return;
  }

  const us = user;
  const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const languageAbbr = us.details?.language.toUpperCase() ?? langDefault;
  const languageId = (await tx.language.findUnique({ where: { abbreviation: languageAbbr } }))?.id;
  const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
  const hostname = process.env.NEXTAUTH_URL;

  const [text, textEmail, subject, link] = replaceNotificationInfo({
    commentToUser: us.Comment?.length ?? 0,
    communitySummary: communitySummary,
    ideaToUser: us.ideas?.length ?? 0,
    karmaToUser: us.karmaHistoric?.reduce((acc, elem) => acc + elem.karma.value, 0) ?? 0,
    nameServer: hostname ?? '',
    votedToUser: us.HistoricVoted?.length ?? 0,
    votesReceived: us.ideas?.reduce((acc, elem) => acc + elem.HistoricVoted.length, 0) ?? 0,
    commentsReceived: us.ideas?.reduce((acc, elem) => acc + elem.comments.length, 0) ?? 0,
    userName: NameUser(us, settings, true) ?? '',
    ExpertUser: ExpertUser,
    languageAbbr: languageAbbr,

    defaultText: notInfo?.defaultText ?? '',
    defaultEmailText: notInfo?.defaultEmailText ?? '',
    defaultSubject: notInfo?.defaultSubject ?? '',
    defaultLink: notInfo?.defaultLink ?? ''
  });

  const data = {
    emailSubject: subject ?? '',
    link: link ?? '',
    emailText: textEmail ?? '',
    text: text ?? '',
    notificationId: notification.id,
    userId: us.id,
    seen: false,
    sent: false,
    sendingDate: sendDate
  };

  return tx.notificationUser.createMany({
    data: data
  });
};

const CreateNotificationMonth = async ({
  tx,
  codeNotification,
  usersId,
  frequency,
  expert
}: {
  tx: Prisma.TransactionClient;
  codeNotification: string;
  usersId: string;
  frequency: 'weekly' | 'monthly';
  expert?: boolean;
}) => {
  const now = new Date();
  const lastMonthStartDate = new Date(now);
  if (frequency === 'weekly') {
    lastMonthStartDate.setDate(now.getDate() - 7);
  } else {
    lastMonthStartDate.setMonth(now.getMonth() - 1);
  }

  const oneWeekAgo = new Date(now);
  oneWeekAgo.setDate(now.getDate() - 7);

  now.setMinutes(now.getMinutes() - 10);

  const notification = await tx.notification.findFirst({
    where: {
      code: codeNotification,
      active: true
    },
    include: { info: true }
  });

  if (!notification) return;

  if (expert) {
    const userExpert = await tx.user.findFirst({
      where: {
        id: usersId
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
                  gte: oneWeekAgo,
                  lte: now
                }
              },
              include: {
                comments: {
                  where: {
                    createdAt: {
                      gte: oneWeekAgo,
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
                      gte: oneWeekAgo,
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
                    gte: oneWeekAgo,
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
                          gte: oneWeekAgo,
                          lte: now
                        },
                        isContribution: false
                      }
                    },
                    HistoricVoted: {
                      where: {
                        createdAt: {
                          gte: oneWeekAgo,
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

    const dataExpert: ExpertUser = {
      ideasCategory: userExpert?.categories.reduce((acc, elem) => acc + elem.ideas.length, 0) ?? 0,
      commentsCategory:
        userExpert?.categories.reduce((acc, elem) => {
          const commentsCount = elem.ideas.reduce((commentsAcc, idea) => commentsAcc + idea.comments.length, 0);
          return acc + commentsCount;
        }, 0) ?? 0,

      votedCategory:
        userExpert?.categories.reduce((acc, elem) => {
          const votedCount = elem.ideas.reduce((vote, idea) => vote + idea.HistoricVoted.length, 0);
          return acc + votedCount;
        }, 0) ?? 0,

      ideasContest: userExpert?.contests.reduce((acc, elem) => acc + elem.ideas.length, 0) ?? 0,
      commentsContest:
        userExpert?.contests.reduce((acc, elem) => {
          const commentsCount = elem.ideas.reduce((commentsAcc, idea) => commentsAcc + idea.idea.comments.length, 0);
          return acc + commentsCount;
        }, 0) ?? 0,

      votedContest:
        userExpert?.contests.reduce((acc, elem) => {
          const votedCount = elem.ideas.reduce((vote, idea) => vote + idea.idea.HistoricVoted.length, 0);
          return acc + votedCount;
        }, 0) ?? 0
    };

    if (
      dataExpert.ideasCategory === 0 &&
      dataExpert.commentsCategory === 0 &&
      dataExpert.votedCategory === 0 &&
      dataExpert.ideasContest === 0 &&
      dataExpert.commentsContest === 0 &&
      dataExpert.votedContest === 0
    ) {
      return;
    }

    return await sendNotificationsMonth({
      notification,
      sendDate: now,
      tx,
      user: userExpert,
      ExpertUser: dataExpert
    });
  } else {
    const user = await tx.user.findFirst({
      where: {
        id: {
          in: usersId
        }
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

    const communityVotes = await tx.historicVoted.findMany({
      where: {
        createdAt: {
          gte: lastMonthStartDate,
          lte: now
        }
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
      }
    });

    const communityIdeas = await tx.idea.findMany({
      where: {
        createdAt: {
          gte: lastMonthStartDate,
          lte: now
        },
        state: 'PUBLISHED'
      }
    });

    const uniqueIdeaIds = new Set<string>();

    const evaluationsExpert = await tx.expertAnswer.findMany({
      where: {
        createdAt: {
          gte: lastMonthStartDate,
          lte: now
        }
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

    if (user?.ideas.length === 0 && user.Comment.length === 0 && user.HistoricVoted.length === 0) {
      const notificationWithoutActivity = await tx.notification.findFirst({
        where: {
          code: 'NotificationWithoutActivity'
        },
        include: { info: true }
      });

      if (!notificationWithoutActivity) return;

      return await sendNotificationsMonth({
        communitySummary,
        notification: notificationWithoutActivity,
        sendDate: now,
        tx,
        user
      });
    } else {
      return await sendNotificationsMonth({
        communitySummary,
        notification,
        sendDate: now,
        tx,
        user
      });
    }
  }
};

export default CreateNotificationMonth;
