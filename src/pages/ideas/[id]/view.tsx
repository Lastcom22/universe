/* eslint-disable @typescript-eslint/no-non-null-assertion */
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
import IdeaEvaluations from '@/components/ui-component/IdeaEvaluations';
import { useSession } from 'next-auth/react';
import IdeaComment from '@/components/ui-component/IdeaComment';
import useOnMountEffect from '@/hooks/useOnMountEffect';

const View = ({}) => {
  const t = useTranslations('Idea');

  //const { data, isLoading } = api.ideas.getAll.useQuery();

  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;

  const idIdea = router.query.id as string;

  const { data: ideaData, isLoading, refetch } = api.ideas.get.useQuery({ id: idIdea });

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading} = api.lifeCycleGroup.getAll.useQuery();

	const { data: ideaToUserData, isLoading: ideaToUserIsLoading} = api.ideaToUser.get.useQuery({ userId: user!.id, ideaId: idIdea });
  
  const increaseViews = api.ideas.increaseViews.useMutation()

  useOnMountEffect(() => {
    increaseViews.mutate({id: idIdea, userId: user!.id})
    refetch().catch((err) => {console.log(err)})    
  }, [])
  

  if (isLoading || lifeCycleGroupIsLoading || ideaToUserIsLoading) {
    return <Loader />;
  }
  

  if (!ideaData) {
    return null
  }

  return (
    <>
      <div className='w-full max-w-6xl flex flex-col'>
        <BreadcrumbsIdea />
        <div className='flex flex-row mb-5'>
          <IdeaDetail idea={ideaData}/>
          <SidebarIdeaDetail idea={ideaData} lifeCycleGroup={lifeCycleGroupData ?? []} ideaToUser={ideaToUserData ?? undefined} />
        </div>
        <div>
          <IdeaEvaluations idea={ideaData}/>
        </div>
        <div>
          <IdeaComment idea={ideaData}/>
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
