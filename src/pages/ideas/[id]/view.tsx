import DetailIdea from '@/components/idea/DetailIdea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { prisma } from '@/server/db';
import { getServerAuthSession } from '@/server/auth';
import { updateLastConnection } from '@/utils/updateLastConnection';

function Page({ setting }: { setting: EdgeConfig }) {
  return <DetailIdea setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = [
  'Idea',
  'DetailIdea',
  'ModalReportDuplicateIdea',
  'Ideacontributor',
  'IdeaDetail',
  'Breadcrumbs',
  'IdeaComponent',
  'IdeaInfoAuthor',
  'IdeaLifeCycle',
  'IdeaEvaluations',
  'IdeaTags',
  'Unauthorized',
  'IdeaComment',
  'FormatRelativeDate',
  ...Layout.messages
];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  await updateLastConnection(context)
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const userSession = await getServerAuthSession(context);

  const userId = userSession?.user.id ?? '';

  const idIdea = context.query.id as string;

  const userExpert = userId
    ? await prisma.user.findFirst({
        where: {
          id: userId,
          OR: [
            {
              categories: {
                some: {
                  ideas: {
                    some: {
                      id: idIdea ?? ''
                    }
                  }
                }
              }
            },
            {
              contests: {
                some: {
                  ideas: {
                    some: {
                      ideaId: idIdea ?? ''
                    }
                  }
                }
              }
            }
          ]
        }
      })
    : undefined;

  const userAdmin = userSession?.user.role?.name === 'ADMIN';

  const idea = idIdea
    ? await prisma.idea.findFirst({
        where: {
          id: idIdea,
          AND: [
            ...(!userAdmin && !userExpert
              ? [
                  {
                    OR: [
                      { roomId: null },
                      ...(userId
                        ? [
                            { authors: { some: { id: userId } } },
                            {
                              Room: {
                                users: {
                                  some: {
                                    id: userId
                                  }
                                }
                              }
                            }
                          ]
                        : [])
                    ]
                  },
                  {
                    OR: [{ bagId: null }, { bag: { ideavisible: true } }, ...(userId ? [{ authors: { some: { id: userId } } }] : [])]
                  },
                  {
                    OR: [
                      { ideaToContest: { every: { contest: { privateIdeation: false } } } },
                      ...(userId ? [{ authors: { some: { id: userId } } }] : [])
                    ]
                  },
                  {
                    OR: [{ status: { hideIdeas: false } }, ...(userId ? [{ authors: { some: { id: userId } } }] : [])]
                  }
                ]
              : [])
          ],
          OR: [
            {
              active: true
            },
            {
              state: 'DRAFT'
            }
          ]
        }
      })
    : undefined;

  if (!idea) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  //settings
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
      setting
    }
  };
}
