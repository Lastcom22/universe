import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/server/auth';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import IdeaComponent from '@/components/ui-component/Idea';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import IdeaDetail from '@/components/ui-component/IdeaDetail';

import Loader from '@/components/ui-component/Loader';
import SidebarIdeaDetail from '@/components/ui-component/SidebarIdeaDetail';

const View = ({}) => {
  const t = useTranslations('Ideation');

  //const { data, isLoading } = api.ideas.getAll.useQuery();


  const router = useRouter();
  const idIdea = router.query.id;

  const { data: ideaData, isLoading } = api.ideas.get.useQuery({ id: idIdea });

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <BreadcrumbsIdea />
      <div className='w-full max-w-6xl flex flex-row'>
        <IdeaDetail idea={ideaData}/>
        <SidebarIdeaDetail idea={ideaData}/>
      </div>
    </>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
View.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
View.messages = ['Ideation', ...Layout.messages];

export default View;
  

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {

  const session = await getServerSession(context.req, context.res, authOptions);
  const messages = await getLocaleMessages('en', View.messages);

  return {
    props: {
      messages
    }
  };
}
