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
import { useEffect } from 'react';
import { IdeaView } from '@/components/ui-component/Idea';

const View = ({}) => {
  const t = useTranslations('Idea');

  //const { data, isLoading } = api.ideas.getAll.useQuery();

  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;

  const idIdea = router.query.id;

  const { data: ideaData, isLoading } = api.ideas.get.useQuery({ id: idIdea });

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading} = api.lifeCycleGroup.getAll.useQuery();

	const { data: ideaToUserData, isLoading: ideaToUserIsLoading} = api.ideaToUser.get.useQuery({ userId: user.id, ideaId: idIdea });
  

  const updateViewsIdea = api.ideas.update.useMutation()

  // if (!isLoading) {
  //   const totalViews = ideaData?.totalViews;
  //     console.log("Entrooooo")
  //     console.log(totalViews)
  //     updateViewsIdea.mutate({
  //       id: idIdea,
  //       totalViews: totalViews+1,
  //     }); 
  // }
  //
  // useEffect(() => {
  //   const onCompleted = (ideaData: IdeaView) => { 
  //     const totalViews = ideaData?.totalViews;
  //     console.log("Entrooooo")
  //     console.log(totalViews)
  //     updateViewsIdea.mutate({
  //       id: idIdea,
  //       totalViews: totalViews+1,
  //     }); 
  //   };
    
  // }, [ideaData]);

  

  if (isLoading || lifeCycleGroupIsLoading || ideaToUserIsLoading) {
    return <Loader />;
  }
  

  return (
    <>
      <div className='w-full max-w-6xl flex flex-col'>
        <BreadcrumbsIdea />
        <div className='flex flex-row mb-5'>
          <IdeaDetail idea={ideaData}/>
          <SidebarIdeaDetail idea={ideaData} lifeCycleGroup={lifeCycleGroupData} ideaToUser={ideaToUserData} />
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
