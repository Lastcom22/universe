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

type communitySummary = {
  comments: number;
  voted: number;
  ideas: number;
  evaluations: number;
};

type UserProps = (User & {
  HistoricVoted: HistoricVoted[];
  Comment: Comment[];
  karmaHistoric: (UserToKarma & { karma: Karma })[];
  ideas: (Idea & {HistoricVoted: HistoricVoted[]; comments: Comment[] })[];
  details?: UserDetails | null;
})[];

const replaceNotificationInfo = ({
  ideaToUser,
  commentToUser,
  votedToUser,
  karmaToUser,
  nameServer,
  communitySummary,
  defaultEmailText,
  defaultLink,
  defaultSubject,
  defaultText,
  commentsReceived,
  votesReceived,
  userName
}: {
  communitySummary: communitySummary;
  commentsReceived: number;
  votesReceived: number;
  ideaToUser: number;
  karmaToUser: number;
  commentToUser: number;
  votedToUser: number;
  defaultText: string;
  defaultEmailText: string;
  defaultSubject: string;
  defaultLink: string;
  nameServer: string;
  userName: string;
}) => {
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });

  return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
    replace(text, [
      { initial: '%ideas', final: `<b>${communitySummary.ideas}</b>` },
      { initial: '%votes', final: `<b>${communitySummary.voted}</b>` },
      { initial: '%comments', final: `<b>${communitySummary.comments}</b>` },
      { initial: '%evaluations', final: `<b>${communitySummary.evaluations}</b>` },
      { initial: '%ideaToUser', final: `<b>${ideaToUser}</b>` },
      { initial: '%server', final: nameServer },
      { initial: '%user', final: userName },
      { initial: '%month ', final: currentMonth },
      { initial: '%karmaToUser', final: `<b>${karmaToUser}</b>` },
      { initial: '%commentToUser', final: `<b>${commentToUser}</b>` },
      { initial: '%votedToUser', final: `<b>${votedToUser}</b>` },
      { initial: '%voteReceived', final: `<b>${votesReceived}</b>` },
      { initial: '%commentReceived', final: `<b>${commentsReceived}</b>` }
    ])
  );
};

const sendNotificationsMonth = async ({
  communitySummary,
  users,
  notification,
  tx,
  sendDate
}: {
  communitySummary: communitySummary;
  users: UserProps;
  notification: Notification & { info: NotificationToLanguage[] };
  tx: Prisma.TransactionClient;
  sendDate: Date;
}) => {
  if (!notification || users.length === 0) {
    return;
  }
  const data = await Promise.all(
  users.map(async (us) => {
    const languageAbbr = us.details?.language.toUpperCase() ?? 'EN';

    const languageId = (await tx.language.findUnique({ where: { abbreviation: languageAbbr } }))?.id;
    const notInfo = notification?.info.find((x) => x.languageId === languageId) ?? notification?.info[0];
    const hostname = process.env.NEXTAUTH_URL;

    const [text, textEmail, subject, link] = replaceNotificationInfo({
      commentToUser: us.Comment.length,
      communitySummary: communitySummary,
      ideaToUser: us.ideas.length,
      karmaToUser: us.karmaHistoric.reduce((acc, elem) => acc + elem.karma.value, 0),
      nameServer: hostname ?? '',
      votedToUser: us.HistoricVoted.length,
      votesReceived: us.ideas.reduce((acc, elem) => acc + elem.HistoricVoted.length, 0),
      commentsReceived:  us.ideas.reduce((acc, elem) => acc + elem.comments.length, 0),
      userName: us.name ?? '',

      defaultText: notInfo?.defaultText ?? '',
      defaultEmailText: notInfo?.defaultEmailText ?? '',
      defaultSubject: notInfo?.defaultSubject ?? '',
      defaultLink: notInfo?.defaultLink ?? ''
    });
    return {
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
  })
  )

  return tx.notificationUser.createMany({
    data: data
  });
};

const CreateNotificationMonth = async ({
  tx,
  codeNotification,
  usersId
}: {
  tx: Prisma.TransactionClient;
  codeNotification: string;
  usersId: string;
}) => {
  const now = new Date();
  const lastMonthStartDate = new Date(now);
  lastMonthStartDate.setMonth(now.getMonth() - 1);

  now.setMinutes(now.getMinutes() - 10);

  const notification = await tx.notification.findFirst({
    where: {
      code: codeNotification
    },
    include: { info: true }
  });

  if (!notification) return;

  const users = await tx.user.findMany({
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
            },
          },
          comments: {
            where: {
              createdAt: {
                gte: lastMonthStartDate,
                lte: now
              }
            },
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


  return await sendNotificationsMonth({
    communitySummary,
    notification,
    sendDate: now,
    tx,
    users

  })
};

export default CreateNotificationMonth;
