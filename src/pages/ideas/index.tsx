import ListIdeas from '@/components/idea/ListIdeas';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { prisma } from '@/server/db';
import { getServerAuthSession } from '@/server/auth';
import type { Category, Cities, ContestToLanguage, Countries, IdeaTag, Language, LifeCycle, Tags } from '@prisma/client';
import { updateLastConnection } from '@/utils/updateLastConnection';

export type contentFilter = {
  language?: Language[];
  categorys?: Category[];
  location?: {
    cities: Cities[];
    countries: Countries[] | [];
  };
  bags?: {
    id: string;
    bagInfo: {
      name: string;
    }[];
  }[];
  contest?: {
    id: string;
    contestInfo: ContestToLanguage[];
  }[];
  lifeCycle?: LifeCycle[];
  tagsIdea?: IdeaTag[];
  tags?: Tags[];
};

function Page({ setting, contentFilter }: { setting: EdgeConfig; contentFilter: contentFilter }) {
  return <ListIdeas contentFilter={contentFilter} settings={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Ideas', 'Pagination', 'IdeaComponent', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  await updateLastConnection(context)
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const userSession = await getServerAuthSession(context);
  const userId = userSession?.user.id ?? '3233333131212';

  //settings
  const multilanguage = setting?.features_activation.multilanguage === 'true';
  const require_login = setting?.login.require_login === 'true';

  const language = multilanguage
    ? await prisma.language.findMany({
        where: { active: true }
      })
    : null;

  const categorys = await prisma.category.findMany({
    where: {
      active: true
    }
  });

  const cities = await prisma.cities.findMany({
    where: {
      userDetails: {
        some: {
          user: {
            createdByIdea: {
              some: {
                active: true
              }
            }
          }
        }
      }
    },
    include: {
      Countries: true
    }
  });

  const countriesMap = new Map<string, Countries>();

  const countries = cities.reduce<Countries[]>((acc, city) => {
    const country = city.Countries;
    if (country && country.name && !countriesMap.has(country.name)) {
      countriesMap.set(country.name, country);
      acc.push(country);
    }
    return acc;
  }, []);

  const contest = await prisma.contest.findMany({
    where: {
      active: true,
      visibility: 'PUBLIC',
      OR: [
        {
          roomId: null
        },
        {
          room: {
            users: {
              some: {
                id: userId
              }
            }
          }
        },
        {
          room: {
            access: 'DIRECT'
          }
        }
      ]
    },
    select: {
      id: true,
      contestInfo: true
    }
  });

  const tagsIdea = await prisma.ideaTag.findMany({
    where: {
      ideas: {
        some: {
          active: true
        }
      }
    },
    orderBy: {
      ideas: {
        _count: 'desc'
      }
    },
    take: 30
  });

  const tags = await prisma.tags.findMany({
    where: {
      ideas: {
        some: {
          active: true
        }
      }
    }
  });

  const bags = await prisma.bag.findMany({
    where: {
      ideavisible: true,
      active: true,
      ideas: {
        some: {
          active: true,
          state: 'PUBLISHED'
        }
      }
    },
    select: {
      id: true,
      bagInfo: {
        select: {
          name: true
        }
      }
    }
  });

  const lifeCycle = userId ? await prisma.lifeCycle.findMany({ where: { active: true }, orderBy: { order: 'asc' } }) : null;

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
      contentFilter: {
        language,
        categorys: categorys.map((c) => ({
          ...c,
          createdAt: c.createdAt.getTime()
        })),
        location: { cities, countries },
        contest,
        tagsIdea,
        bags,
        lifeCycle,
        tags: tags.map((t) => ({
          ...t,
          createdAt: t.createdAt.getTime(),
          updatedAt: t.updatedAt.getTime()
        }))
      }
    }
  };
}
