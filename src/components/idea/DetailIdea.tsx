/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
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
import FlashMessage from '@/utils/flash-messages/messages';
import { useTranslations } from 'next-intl';
import ViewSimilarsIdeas from '../ui-component/IdeasSimilars';

const DetailIdea = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('DetailIdea');
  const router = useRouter();
  const { data } = useSession();
  const user = data?.user;

  const idIdea = router.query.id as string;

  const { data: ideaData, isLoading, refetch } = api.ideas.get.useQuery({ id: idIdea });
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();
  const {
    data: ideaToUserData,
    isLoading: ideaToUserIsLoading,
    refetch: refetchUser
  } = api.ideaToUser.get.useQuery({ userId: user!.id, ideaId: idIdea });

  const increaseViews = api.ideas.increaseViews.useMutation();

  useOnMountEffect(() => {
    increaseViews.mutate({ id: idIdea, userId: user!.id });
    refetch().catch((err) => {
      console.log(err);
    });
  }, []);

  if (isLoading || lifeCycleGroupIsLoading || ideaToUserIsLoading) {
    return <Loader />;
  }
  if (!ideaData) {
    return null;
  }

  return (
    <>
      {ideaData.reportDuplicate ? <FlashMessage open={true} severity="warning" title={t('duplicate')} /> : ''}
      {ideaData.totalViews === 1 ? <FlashMessage open={true} severity="success" title={t('createSuccess')} /> : ''}
      <div className="flex w-full max-w-6xl flex-col">
        <BreadcrumbsIdea id={idIdea} name={ideaData?.ideaInfo[0]?.title ?? 'none'} />
        <div className="mb-24 flex flex-col sm:flex-row">
          <IdeaDetail idea={ideaData} />
          <SidebarIdeaDetail
            callback={() => {
              refetchUser().catch((err) => {
                console.error(err);
              });
            }}
            idea={ideaData}
            lifeCycleGroup={lifeCycleGroupData ?? []}
            ideaToUser={ideaToUserData ?? undefined}
            checkPermission={checkPermission}
          />
        </div>
        <div className="mt-2">
          <IdeaEvaluations idea={ideaData} />
        </div>
        <div>
          <IdeaComment idea={ideaData} />
        </div>
        <div>
          <ViewSimilarsIdeas id={ideaData.id} />
        </div>
      </div>
    </>
  );
};

export default withPermission(DetailIdea);
