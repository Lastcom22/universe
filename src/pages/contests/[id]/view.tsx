import DetailContest from '@/components/contest/DetailContest';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { prisma } from '@/server/db';
import { RoleName } from '@prisma/client';
import { getServerAuthSession } from '@/server/auth';

function Page({ setting }: { setting: EdgeConfig }) {
  return <DetailContest setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Page.messages = ['Contest', 'Breadcrumbs', 'Unauthorized', 'IdeaComponent', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const userSession = await getServerAuthSession(context);

  const idContest = context.query.id as string;

  const userAdmin = userSession?.user?.role?.name === RoleName.ADMIN;

  const userMe = userSession?.user?.id ?? undefined;

  const additionalWhereConditions = [];

  if (!userAdmin) {
    additionalWhereConditions.push({
      OR: [
        {
          room: {
            users: {
              some: {
                id: userMe
              }
            }
          }
        },
        { room: { is: null } }
      ]
    });
  }

  const contest = await prisma.contest.findFirst({
    where: {
      AND: [{ active: true }, { id: idContest }, ...additionalWhereConditions]
    }
  });

  if (!contest) {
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
