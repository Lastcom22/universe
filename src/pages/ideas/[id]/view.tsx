import DetailIdea from '@/components/idea/DetailIdea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';

function Page() {
  return <DetailIdea />;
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

  return {
    props: {
      messages
    }
  };
}
