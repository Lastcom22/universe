import DetailIdea from '@/components/idea/DetailIdea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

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
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
