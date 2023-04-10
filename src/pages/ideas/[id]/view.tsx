import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import IdeaDetail from '@/components/ui-component/IdeaDetail';
import IdeaComment from '@/components/ui-component/IdeaComment';
import { getUserLocaleMessages } from '@/utils/messages';
import Loader from '@/components/ui-component/Loader';
import SidebarIdeaDetail from '@/components/ui-component/SidebarIdeaDetail';
import IdeaEvaluations from '@/components/ui-component/IdeaEvaluations';

const View = ({}) => {
  const router = useRouter();
  const idIdea = router.query.id;

  const { data: ideaData, isLoading } = api.ideas.get.useQuery({ id: idIdea as string });

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }
  if (!ideaData) {
    return null
  }

  return (
    <>
      <div className="flex w-full max-w-6xl flex-col">
        <BreadcrumbsIdea />
        <div className="mb-5 flex flex-row">
          <IdeaDetail idea={ideaData} />
          <SidebarIdeaDetail idea={ideaData} lifeCycleGroup={lifeCycleGroupData ?? []} />
        </div>
        <div>
          <IdeaEvaluations idea={ideaData} />
        </div>
        <div>
          <IdeaComment idea={ideaData} />
        </div>
      </div>
    </>
  );
};

View.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

View.messages = ['Idea', 'IdeaDetail', 'IdeaInfoAuthor', 'IdeaLifeCycle', 'IdeaEvaluations', 'IdeaComment', ...Layout.messages];

export default View;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, View.messages);

  return {
    props: {
      messages
    }
  };
}
