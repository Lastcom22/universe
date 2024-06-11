import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ViewUser, { type FullUser } from '@/components/user/ViewUser';
import { prisma } from '@/server/db';
import { RoleName } from '@prisma/client';
import { getServerAuthSession } from '@/server/auth';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

function Page({ setting, user }: { setting: EdgeConfig; user: FullUser }) {
  return <ViewUser user={user} setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['ViewUser', 'ListUser', 'IdeaComment', 'IdeaComponent', 'UserInfo', 'RoomList', 'FormatRelativeDate', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const userSession = await getServerAuthSession(context);

  const { id } = context.query;

  const userData = await prisma.user.findFirst({
    where: {
      id: userSession?.user.id ?? ''
    },
    include: {
      contests: true,
      role: true
    }
  });

  const userAdmin = userData?.role?.name === RoleName.ADMIN;

  const user = await prisma.user.findFirst({
    where: {
      id: id as string
    },
    include: {
      valueExtraFields: {
        orderBy: {
          userExtraField: {
            position: 'asc'
          }
        },
        include: {
          userExtraField: true
        }
      },
      categories: {
        where: {
          active: true
        }
      },
      Comment: {
        where: {
          type: 'IDEA',
          active: true
        },
        include: {
          user: {
            include: {
              details: true
            }
          }
        }
      },
      HistoricVoted: true,
      ideas: {
        where: {
          OR: [
            {
              active: true
            },
            {
              state: 'DRAFT'
            }
          ],
          ...(userAdmin
            ? {}
            : {
                AND: [
                  {
                    OR: [
                      { bagId: null },
                      { bag: { ideavisible: true } },
                      ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : [])
                    ]
                  },
                  {
                    OR: [
                      { ideaToContest: { every: { contest: { privateIdeation: false } } } },
                      ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : []),
                      {
                        ideaToContest: {
                          some: { contestId: { in: userData?.contests?.map((contest) => contest.id) || [] } }
                        }
                      }
                    ]
                  },
                  {
                    OR: [{ roomId: null }, { Room: { secret: false } }]
                  },
                  {
                    OR: [{ status: { hideIdeas: false } }, ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : [])]
                  }
                ]
              })
        },
        include: {
          ideaToContest: {
            include: {
              contest: true
            }
          },
          bag: {
            select: {
              blockVotes: true
            }
          },
          authors: true,
          createdBy: {
            include: {
              details: true
            }
          },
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
          roomInfo: true,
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
          },
          ideas: {
            where: {
              active: true,
              state: 'PUBLISHED'
            },
            select: {
              id: true
            }
          }
        }
      },
      subscriptions: {
        where: {
          idea: {
            active: true,
            state: 'PUBLISHED',
            ...(userAdmin
              ? {}
              : {
                  AND: [
                    {
                      OR: [
                        { bagId: null },
                        { bag: { ideavisible: true } },
                        ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : [])
                      ]
                    },
                    {
                      OR: [
                        { ideaToContest: { every: { contest: { privateIdeation: false } } } },
                        ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : []),
                        { ideaToContest: { some: { contestId: { in: userData?.contests.map((contest) => contest.id) || [] } } } }
                      ]
                    },
                    {
                      OR: [{ roomId: null }, { Room: { secret: false } }]
                    },
                    {
                      OR: [{ status: { hideIdeas: false } }, ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : [])]
                    }
                  ]
                })
          }
        },
        include: {
          idea: {
            include: {
              bag: {
                select: {
                  blockVotes: true
                }
              },
              ideaToContest: {
                include: {
                  contest: true
                }
              },
              authors: true,
              createdBy: {
                include: {
                  details: true
                }
              },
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
              details: {
                include: {
                  cities: true
                }
              }
            }
          }
        }
      },
      following: {
        include: {
          following: {
            include: {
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
              details: {
                include: {
                  cities: true
                }
              }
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

  const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';

  return {
    props: {
      messages,
      setting,
      user: {
        ...user,
        name: isUc3m ? null : user.name,
        email: isUc3m ? null : user.email,
        details: {
          ...user.details,
          firstName: isUc3m ? null : user.details?.firstName ?? null,
          secondLastName: isUc3m ? null : user.details?.secondLastName ?? null,
          firstLastName: isUc3m ? null : user.details?.firstLastName ?? null
        },
        valueExtraFields: user.valueExtraFields.map((ex) => ({
          ...ex,
          createdAt: ex.createdAt.getTime(),
          updatedAt: ex.updatedAt.getTime(),
          userExtraField: {
            ...ex.userExtraField,
            createdAt: ex.userExtraField?.createdAt.getTime() ?? null,
            updatedAt: ex.userExtraField?.updatedAt.getTime() ?? null
          }
        })),
        categories: user.categories.map((cat) => ({
          ...cat,
          createdAt: cat.createdAt.getTime()
        })),
        AbuseReport: user.AbuseReport.map((abu) => ({
          ...abu,
          Complaints: abu.Complaints.map((comp) => ({
            ...comp,
            createdAt: comp.createdAt.getTime(),
            updatedAt: comp.updatedAt.getTime()
          }))
        })),
        createdAt: user.createdAt.getTime(),
        updatedAt: user.updatedAt.getTime(),
        emailVerified: user.emailVerified?.getTime() ?? null,
        passwordUpdatedAt: user.passwordUpdatedAt?.getTime() ?? null,
        rooms: user.rooms.map((r) => ({
          ...r,
          roomInvitations: r.roomInvitations.map((i) => ({
            ...i,
            createdAt: i.createdAt.getTime()
          })),
          createdAt: r.createdAt.getTime()
        })),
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
              name: isUc3m ? null : a.name,
              email: isUc3m ? null : a.email,
              emailVerified: a.emailVerified?.getTime() ?? null,
              createdAt: a.createdAt.getTime(),
              updatedAt: a.updatedAt.getTime()
            })),
            comments: s.idea.comments.map((c) => ({
              createdAt: c.createdAt.getTime()
            })),
            createdBy: {
              ...s.idea.createdBy,
              name: isUc3m ? null : s.idea.createdBy.name,
              email: isUc3m ? null : s.idea.createdBy.email,
              details: {
                ...s.idea.createdBy.details,
                firstName: isUc3m ? null : s.idea.createdBy.details?.firstName ?? null,
                secondLastName: isUc3m ? null : s.idea.createdBy.details?.secondLastName ?? null,
                firstLastName: isUc3m ? null : s.idea.createdBy.details?.firstLastName ?? null
              },
              emailVerified: s.idea.createdBy.emailVerified?.getTime() ?? null,
              passwordUpdatedAt: s.idea.createdBy.passwordUpdatedAt?.getTime() ?? null,
              createdAt: s.idea.createdBy.createdAt.getTime(),
              updatedAt: s.idea.createdBy.updatedAt.getTime()
            },
            updatedAt: s.idea.updatedAt.getTime(),
            userInteractions: s.idea.userInteractions.map((ui) => ({
              ...ui,
              createdAt: ui.createdAt.getTime(),
              updatedAt: ui.updatedAt.getTime()
            })),
            ideaToContest: s.idea.ideaToContest.map((ideaToC) => ({
              ...ideaToC,
              contest: {
                ...ideaToC.contest,
                startDate: ideaToC.contest.startDate.getTime(),
                endDate: ideaToC.contest.endDate.getTime(),
                deliberationDate: ideaToC.contest.deliberationDate?.getTime() ?? null,
                voteDate: ideaToC.contest.voteDate?.getTime() ?? null
              }
            }))
          }
        })),
        followers: user.followers.map((f) => ({
          ...f,
          follower: {
            ...f.follower,
            createdAt: f.follower.createdAt.getTime(),
            updatedAt: f.follower.updatedAt.getTime(),
            name: isUc3m ? null : f.follower.name,
            email: isUc3m ? null : f.follower.email,
            details: {
              ...f.follower.details,
              firstName: isUc3m ? null : f.follower.details?.firstName ?? null,
              secondLastName: isUc3m ? null : f.follower.details?.secondLastName ?? null,
              firstLastName: isUc3m ? null : f.follower.details?.firstLastName ?? null
            },
            emailVerified: f.follower.emailVerified?.getTime() ?? null,
            passwordUpdatedAt: f.follower.passwordUpdatedAt?.getTime() ?? null
          }
        })),
        following: user.following.map((f) => ({
          ...f,
          following: {
            ...f.following,
            name: isUc3m ? null : f.following.name,
            email: isUc3m ? null : f.following.email,
            details: {
              ...f.following.details,
              firstName: isUc3m ? null : f.following.details?.firstName ?? null,
              secondLastName: isUc3m ? null : f.following.details?.secondLastName ?? null,
              firstLastName: isUc3m ? null : f.following.details?.firstLastName ?? null
            },
            createdAt: f.following.createdAt.getTime(),
            updatedAt: f.following.updatedAt.getTime(),
            emailVerified: f.following.emailVerified?.getTime() ?? null,
            passwordUpdatedAt: f.following.passwordUpdatedAt?.getTime() ?? null
          }
        })),
        Comment: user.Comment.map((com) => ({
          ...com,
          createdAt: com.createdAt.getTime(),
          user: {
            ...com.user,
            name: isUc3m ? null : com.user.name,
            email: isUc3m ? null : com.user.email,
            details: {
              ...com.user.details,
              firstName: isUc3m ? null : com.user.details?.firstName ?? null,
              secondLastName: isUc3m ? null : com.user.details?.secondLastName ?? null,
              firstLastName: isUc3m ? null : com.user.details?.firstLastName ?? null
            },
            emailVerified: com.user.emailVerified?.getTime() ?? null,
            passwordUpdatedAt: com.user.passwordUpdatedAt?.getTime() ?? null,
            createdAt: com.user.createdAt.getTime(),
            updatedAt: com.user.updatedAt.getTime()
          }
        })),
        HistoricVoted: user.HistoricVoted.map((voted) => ({
          ...voted,
          createdAt: voted.createdAt.getTime()
        })),
        ideas: user.ideas.map((idea) => ({
          ...idea,
          ideaToContest: idea.ideaToContest.map((ideaToC) => ({
            ...ideaToC,
            contest: {
              ...ideaToC.contest,
              startDate: ideaToC.contest.startDate.getTime(),
              endDate: ideaToC.contest.endDate.getTime(),
              deliberationDate: ideaToC.contest.deliberationDate?.getTime() ?? null,
              voteDate: ideaToC.contest.voteDate?.getTime() ?? null
            }
          })),
          category: {
            ...idea.category,
            createdAt: idea.category.createdAt.getTime()
          },
          authors: idea.authors.map((a) => ({
            ...a,
            name: isUc3m ? null : a.name,
            email: isUc3m ? null : a.email,
            emailVerified: a.emailVerified?.getTime() ?? null,
            passwordUpdatedAt: a.passwordUpdatedAt?.getTime() ?? null,
            createdAt: a.createdAt.getTime(),
            updatedAt: a.updatedAt.getTime()
          })),
          comments: idea.comments.map((c) => ({
            createdAt: c.createdAt.getTime()
          })),
          createdAt: idea.createdAt.getTime(),
          createdBy: {
            ...idea.createdBy,
            name: isUc3m ? null : idea.createdBy.name,
            email: isUc3m ? null : idea.createdBy.email,
            details: {
              ...idea.createdBy.details,
              firstName: isUc3m ? null : idea.createdBy.details?.firstName ?? null,
              secondLastName: isUc3m ? null : idea.createdBy.details?.secondLastName ?? null,
              firstLastName: isUc3m ? null : idea.createdBy.details?.firstLastName ?? null
            },
            emailVerified: idea.createdBy.emailVerified?.getTime() ?? null,
            passwordUpdatedAt: idea.createdBy.passwordUpdatedAt?.getTime() ?? null,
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
