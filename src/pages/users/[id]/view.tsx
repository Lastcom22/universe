import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ViewUser, { type FullUser } from '@/components/user/ViewUser';
import { prisma } from '@/server/db';

function Page({ user }: { user: FullUser }) {
  return <ViewUser user={user} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['ViewUser', 'ListUser', 'UserInfo', 'RoomList', 'FormatRelativeDate', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  const { id } = context.query;

  const user = await prisma.user.findFirst({
    where: {
      id: id as string
    },
    include: {
      categories: {
        where: {
          active: true
        }
      },
      Comment: {
        where: {
          type: 'IDEA'
        }
      },
      HistoricVoted: true,
      ideas: {
        where: {
          active: true
        },
        include: {
          ideaInfo: {
            include: {
              language: true
            }
          },
          authors: true,
          createdBy: true,
          category: true,
          status: true,
          comments: true,
          tags: true,
          userInteractions: true
        }
      },
      details: true,
      AbuseReport: {
       include: {
        Complaints: true
       }
      },
      rooms: {
        where: {
          active: true
        },
        include: {
          roomInfo: true
        }
      },
      subscriptions: {
        include: {
          idea: {
            include: {
              ideaInfo: {
                include: {
                  language: true
                }
              },
              authors: true,
              createdBy: true,
              category: true,
              status: true,
              comments: true,
              tags: true,
              userInteractions: true
            }
          }
        }
      },
      followers: {
        include: {
          follower: {
            include: {
              ideas: {
                where: {
                  active: true
                }
              },
              details: true
            }
          }
        }
      },
      following: {
        include: {
          following: {
            include: {
              ideas: {
                where: {
                  active: true
                }
              },
              details: true
            }
          }
        }
      }
    }
  });

  if (!user) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      user: {
        ...user,
        categories: user.categories.map((cat) => ({
          ...cat,
          createdAt: cat.createdAt.getTime()
        })),
        AbuseReport: user.AbuseReport.map((abu)=> ({
        ... abu,
        Complaints: abu.Complaints.map((comp)=> ({
         ...comp,
         createdAt: comp.createdAt.getTime(),
         updatedAt:  comp.updatedAt.getTime()
        })),
        })),
        createdAt: user.createdAt.getTime(),
        updatedAt: user.updatedAt.getTime(),
        emailVerified: user.emailVerified?.getTime() ?? null,

        subscriptions: user.subscriptions.map((s) => ({
          ...s,
          idea: {
            ...s.idea,
            createdAt: s.idea.createdAt.getTime(),
            category: {
              ...s.idea.category,
              createdAt: s.idea.category.createdAt.getTime()
            },
            authors: s.idea.authors.map((a) => ({
              ...a,
              emailVerified: a.emailVerified?.getTime() ?? null,
              createdAt: a.createdAt.getTime(),
              updatedAt: a.updatedAt.getTime()
            })),
            comments: s.idea.comments.map((c) => ({
              createdAt: c.createdAt.getTime()
            })),
            createdBy: {
              ...s.idea.createdBy,
              emailVerified: s.idea.createdBy.emailVerified?.getTime() ?? null,
              createdAt: s.idea.createdBy.createdAt.getTime(),
              updatedAt: s.idea.createdBy.updatedAt.getTime()
            },
            updatedAt: s.idea.updatedAt.getTime(),
            userInteractions: s.idea.userInteractions.map((ui) => ({
              ...ui,
              createdAt: ui.createdAt.getTime(),
              updatedAt: ui.updatedAt.getTime()
            }))
          }
        })),
        followers: user.followers.map((f) => ({
          ...f,
          follower: {
            ...f.follower,
            ideas: f.follower.ideas.map((idea) => ({
              ...idea,
              createdAt: idea.createdAt.getTime(),
              updatedAt: idea.updatedAt.getTime()
            })),
            createdAt: f.follower.createdAt.getTime(),
            updatedAt: f.follower.updatedAt.getTime()
          }
        })),
        following: user.following.map((f) => ({
          ...f,
          following: {
            ...f.following,
            ideas: f.following.ideas.map((idea) => ({
              ...idea,
              createdAt: idea.createdAt.getTime(),
              updatedAt: idea.updatedAt.getTime()
            })),
            createdAt: f.following.createdAt.getTime(),
            updatedAt: f.following.updatedAt.getTime()
          }
        })),
        Comment: user.Comment.map((com)=> ({
          ...com,
          createdAt: com.createdAt.getTime()
        })),
        HistoricVoted: user.HistoricVoted.map((voted) => ({
          ...voted,
          createdAt: voted.createdAt.getTime()
        })),
        ideas: user.ideas.map((idea) => ({
          ...idea,
          category: {
            ...idea.category,
            createdAt: idea.category.createdAt.getTime()
          },
          authors: idea.authors.map((a) => ({
            ...a,
            emailVerified: a.emailVerified?.getTime() ?? null,
            createdAt: a.createdAt.getTime(),
            updatedAt: a.updatedAt.getTime()
          })),
          comments: idea.comments.map((c) => ({
            createdAt: c.createdAt.getTime()
          })),
          createdAt: idea.createdAt.getTime(),
          createdBy: {
            ...idea.createdBy,
            emailVerified: idea.createdBy.emailVerified?.getTime() ?? null,
            createdAt: idea.createdBy.createdAt.getTime(),
            updatedAt: idea.createdBy.updatedAt.getTime()
          },
          updatedAt: idea.updatedAt.getTime(),

          userInteractions: idea.userInteractions.map((ui) => ({
            ...ui,
            createdAt: ui.createdAt.getTime(),
            updatedAt: ui.updatedAt.getTime()
          }))
        }))
      }
    }
  };
}
