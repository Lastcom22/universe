import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import IdeaDetail from '@/components/ui-component/IdeaDetail';
import { getUserLocaleMessages } from '@/utils/messages';
import Loader from '@/components/ui-component/Loader';
import SidebarIdeaDetail from '@/components/ui-component/SidebarIdeaDetail';

const View = ({}) => {
  const t = useTranslations('Idea');

  //const { data, isLoading } = api.ideas.getAll.useQuery();


  const router = useRouter();
  const idIdea = router.query.id;

  const { data: ideaData, isLoading } = api.ideas.get.useQuery({ id: idIdea });

  const {data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading} = api.lifeCycleGroup.getAll.useQuery();

  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className='w-full max-w-6xl flex flex-col'>
        <BreadcrumbsIdea />
        <div className='flex flex-row'>
          <IdeaDetail idea={ideaData}/>
          <SidebarIdeaDetail idea={ideaData} lifeCycleGroup={lifeCycleGroupData} />
        </div>
      </div>
    </>
  );
};

View.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>;
};

View.messages = ['Idea', 'IdeaDetail', 'IdeaInfoAuthor', 'IdeaLifeCycle', ...Layout.messages];

export default View;

export async function getServerSideProps(context: GetServerSidePropsContext) {

  const messages = await getUserLocaleMessages(context, View.messages);


  return {
    props: {
      messages
    }
  };
}
