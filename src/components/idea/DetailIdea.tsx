/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { api } from '@/utils/api';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import IdeaDetail from '@/components/ui-component/IdeaDetail';
import IdeaComment from '@/components/ui-component/IdeaComment';
import Loader from '@/components/ui-component/Loader';
import SidebarIdeaDetail from '@/components/ui-component/SidebarIdeaDetail';
import IdeaEvaluations from '@/components/ui-component/IdeaEvaluations';
import { useSession } from 'next-auth/react';
import useOnMountEffect from '@/hooks/useOnMountEffect';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '../ui-component/NotAuthorized';

const DetailIdea = ({ checkPermission }: WithPermissionProps) => {
  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;

  const idIdea = router.query.id as string;

  const { data: ideaData, isLoading, refetch } = api.ideas.get.useQuery({ id: idIdea });

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const { data: ideaToUserData, isLoading: ideaToUserIsLoading } = api.ideaToUser.get.useQuery({ userId: user!.id, ideaId: idIdea });

  const increaseViews = api.ideas.increaseViews.useMutation();

  useOnMountEffect(() => {
    increaseViews.mutate({ id: idIdea, userId: user!.id });
    refetch().catch((err) => {
      console.log(err);
    });
  }, []);

  const isAllowed = checkPermission('view_idea');
  
  if (isLoading || lifeCycleGroupIsLoading || ideaToUserIsLoading) {
    return <Loader />;
  }
  if (!ideaData) {
    return null;
  }


  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="flex w-full max-w-6xl flex-col">
          <BreadcrumbsIdea />
          <div className="mb-5 flex flex-row">
            <IdeaDetail idea={ideaData} />
            <SidebarIdeaDetail idea={ideaData} lifeCycleGroup={lifeCycleGroupData ?? []} ideaToUser={ideaToUserData ?? undefined} checkPermission={checkPermission} />
          </div>
          <div>
            <IdeaEvaluations idea={ideaData} />
          </div>
          <div>
            <IdeaComment idea={ideaData} />
          </div>
        </div>
      )}
    </>
  );
};

export default withPermission(DetailIdea);
