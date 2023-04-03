import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/server/auth';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import IdeaComponent from '@/components/ui-component/Idea';
import SearchIdea from '@/components/ui-component/Searcher/SearchIdea';
import Loader from '@/components/ui-component/Loader';

const Ideas = ({}) => {

  const { data, isLoading } = api.ideas.getAll.useQuery();
  const {data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading} = api.lifeCycleGroup.getAll.useQuery();

  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }

  return (
    <div className='w-full max-w-6xl'>
      <SearchIdea details={data} lifeCycleGroupData={lifeCycleGroupData}></SearchIdea>
    </div>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Ideas.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Ideas.messages = ['Ideas', ...Layout.messages];

export default Ideas;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getLocaleMessages('en', Ideas.messages);

  return {
    props: {
      messages
    }
  };
}
