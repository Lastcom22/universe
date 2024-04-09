import CreateIdea from '@/components/idea/CreateIdea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';
import { prisma } from '@/server/db';
import { type Language } from '@prisma/client';
function Page({ setting, language, contestId }: { setting: EdgeConfig; language: Language[]; contestId?: string }) {
  return <CreateIdea languageData={language} contestId={contestId?.length ? contestId : undefined} setting={setting} />;
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Page.messages = ['CreateIdea', 'IdeaInfo', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const contestId = context.query.contestId as string | undefined;

  if (!contestId && setting.abstract.reception_of_ideas === 'allow_ideas_only_inside_concurso') {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const language = prisma.language.findMany({
    where: {
      active: true
    }
  }) 

  return {
    props: {
      messages,
      language,
      contestId: contestId ?? '',
      setting
    }
  };
}
