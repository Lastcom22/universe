import { type ReactElement } from 'react';

import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ViewUser from '@/components/user/ViewUser';
import { prisma } from '@/server/db';
import { RoleName } from '@prisma/client';
import type { AbuseReport, Category, Complaints, IdeaTag, User, UserDetails, UserExtraField, ValueExtraField } from '@prisma/client';
import { getServerAuthSession } from '@/server/auth';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

export type userInfoCounts = {
  totalIdeasFeatured: number;
  IdeasPublished: number;
  IdeasDraft: number;
  totalViews: number;
  contributionsAcceptedCount: number;
};

export type userCountRelations = {
  rooms: number;
  subscriptions: number;
  HistoricVoted: number;
  Comment: number;
  followers: number;
  following: number;
};

export type UserView = User & {
  details?: UserDetails | null;
  valueExtraFields: (ValueExtraField & { userExtraField?: UserExtraField | null })[];
  AbuseReport: (AbuseReport & { Complaints: Complaints[] })[];
  categories: Category[];
  isFollowing: boolean;
  usedLabels: IdeaTag[];
};

function Page({
  setting,
  user,
  userInfo
}: {
  setting: EdgeConfig;
  user: UserView & { _count: userCountRelations };
  userInfo: userInfoCounts;
}) {
  return <ViewUser userInfo={userInfo} user={user} setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = [
  'ViewUser',
  'ListUser',
  'Pagination',
  'IdeaComment',
  'IdeaComponent',
  'UserInfo',
  'RoomList',
  'FormatRelativeDate',
  ...Layout.messages
];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const userSession = await getServerAuthSession(context);

  const { id } = context.query;

  const userData = userSession?.user.id
    ? await prisma.user.findFirst({
        where: {
          id: userSession?.user.id ?? ''
        },
        include: {
          contests: true,
          role: true
        }
      })
    : undefined;

  const userAdmin = userData?.role?.name === RoleName.ADMIN;

  const whereIdeas = {
    ...(userAdmin
      ? {}
      : {
          AND: [
            {
              OR: [{ bagId: null }, { bag: { ideavisible: true } }, ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : [])]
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
              roomId: null
            },
            {
              OR: [{ status: { hideIdeas: false } }, ...(userSession ? [{ authors: { some: { id: userData?.id } } }] : [])]
            }
          ]
        })
  };

  const user = await prisma.user.findFirst({
    where: {
      id: id as string
    },
    include: {
      _count: {
        select: {
          following: true,
          followers: true,
          rooms: {
            where: {
              active: true
            }
          },
          Comment: {
            where: {
              active: true,
              isContribution: false,
              type: 'IDEA'
            }
          },
          HistoricVoted: true,
          subscriptions: {
            where: {
              hard: true,
              idea: {
                active: true,
                state: 'PUBLISHED',
                ...whereIdeas
              }
            }
          }
        }
      },
      valueExtraFields: {
        where: {
          userExtraField: {
            hide: false
          }
        },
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
      details: true,
      AbuseReport: {
        include: {
          Complaints: true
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

  const usedLabels = await prisma.ideaTag.findMany({
    where: {
      ideas: {
        some: {
          authors: {
            some: {
              id: id as string
            }
          }
        }
      }
    }
  });

  const isFollowing = await prisma.follows.findFirst({
    where: {
      followerId: userSession?.user.id ?? '',
      followingId: id as string
    }
  });

  const ideasCount = await prisma.idea.groupBy({
    by: ['state'],
    where: {
      ...whereIdeas,
      authors: {
        some: {
          id: user.id
        }
      }
    },
    _count: {
      state: true
    }
  });

  const totalViews = await prisma.idea.aggregate({
    where: {
      authors: {
        some: {
          id: user.id
        }
      }
    },
    _count: {
      _all: true
    },
    _sum: {
      totalViews: true,
      totalComments: true,
      totalVotes: true
    }
  });

  const totalIdeasFeatured = await prisma.idea.count({
    where: {
      active: true,
      featured: true,
      authors: {
        some: {
          id: user.id
        }
      }
    }
  });

  const contributionsAcceptedCount = await prisma.comment.count({
    where: {
      active: true,
      userId: id as string,
      accepted: true
    }
  });

  const isUc3m = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_uc3m';

  //settings require_login
  const require_login = setting?.login.require_login === 'true';
  if (!userSession?.user && require_login) {
    return {
      redirect: {
        permanent: false,
        destination: '/login'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      userInfo: {
        IdeasDraft: ideasCount.find((x) => x.state === 'DRAFT')?._count.state ?? null,
        IdeasPublished: ideasCount.find((x) => x.state === 'PUBLISHED')?._count.state ?? null,
        totalIdeasFeatured,
        totalViews: totalViews._sum.totalViews,
        contributionsAcceptedCount
      },
      user: {
        ...user,
        usedLabels,
        isFollowing: isFollowing ? true : false,
        name: isUc3m ? null : user.name,
        email: isUc3m ? null : user.email,
        password: null,
        salt: null,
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
        lastConnectionAt: user.lastConnectionAt?.getTime() ?? null,
        passwordUpdatedAt: user.passwordUpdatedAt?.getTime() ?? null
      }
    }
  };
}
