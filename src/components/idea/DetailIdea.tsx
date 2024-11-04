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
import FlashMessage from '@/utils/flash-messages/messages';
import { useTranslations } from 'next-intl';
import ViewSimilarsIdeas from '../ui-component/IdeasSimilars';
import NotAuthorized from '../ui-component/NotAuthorized';
import { RoleName } from '@prisma/client';
import CommentsPublicSeccion from '../ui-component/IdeaComment/publicComments';
import { ShowEvaluation } from '@/utils/config/showEvaluationInIdea';
import { type EdgeConfig } from '@/types/edge_config';
import { useState } from 'react';

const DetailIdea = ({ setting }: { setting: EdgeConfig }) => {
  const t = useTranslations('DetailIdea');
  const router = useRouter();
  const { data } = useSession();

  const [showDuplicate, setShowDuplicate] = useState(true);
  const [showCreateSuccess, setShowCreateSuccess] = useState(true);
  const [showReportAbuse, setShowReportAbuse] = useState(true);

  const user = data?.user;
  const userAdmin = user?.role?.name === RoleName.ADMIN;

  const { data: userMe } = api.users.me.useQuery();

  const idIdea = router.query.id as string;
  const ideaCreateSuccess = router.query.success;

  const { data: ideaData, isLoading, refetch } = api.ideas.get.useQuery({ id: idIdea });

  const increaseViews = api.ideas.increaseViews.useMutation();

  useOnMountEffect(() => {
    if (user) {
      increaseViews.mutate({ id: idIdea, userId: user.id });
      refetch().catch((err) => {
        console.log(err);
      });
    }
  }, []);

  if (isLoading) {
    return <Loader />;
  }
  if (!ideaData) {
    return null;
  }

  const experCatgory = userMe?.categories.some((c) => c.id === ideaData.categoryId);

  const userExpert = userMe?.contests?.some((userContest) =>
    ideaData.ideaToContest.some((ideaContest) => ideaContest.contestId === userContest.id)
  );

  const userAutors = ideaData.authors.some((aut) => aut.id === userMe?.id);

  if (
    ideaData.ideaToContest &&
    ideaData.ideaToContest.some((cont) => cont.contest.privateIdeation) &&
    !userExpert &&
    !userAutors &&
    !userAdmin
  ) {
    return <NotAuthorized />;
  }

  return (
    <>
      {ideaData.reportDuplicate && showDuplicate && (
        <FlashMessage open={showDuplicate} severity="warning" message={t('duplicate')} onClose={() => setShowDuplicate(false)} />
      )}
      {ideaCreateSuccess && showCreateSuccess && (
        <FlashMessage
          open={showCreateSuccess}
          severity="success"
          message={t('createSuccess')}
          onClose={() => setShowCreateSuccess(false)}
        />
      )}
      {ideaData.AbuseReport?.some((abuse) => abuse.status !== 'IGNORED') && showReportAbuse && (
        <FlashMessage open={showReportAbuse} severity="warning" message={t('reportAbuse')} onClose={() => setShowReportAbuse(false)} />
      )}
      <div className="flex w-full max-w-6xl flex-col">
        <BreadcrumbsIdea id={idIdea} name={ideaData?.title ?? 'none'} />
        <div className="mb-24 flex flex-col sm:flex-row">
          <IdeaDetail idea={ideaData} userMeId={user?.id} settings={setting} />
          <SidebarIdeaDetail idea={ideaData} settings={setting} />
        </div>
        {user && ShowEvaluation(!!ideaData.ideaToContest, userExpert, experCatgory, userAutors, setting.evaluation_idea) && (
          <div className="mt-2">
            <IdeaEvaluations idea={ideaData} settings={setting} />
          </div>
        )}
        {user ? (
          <div>
            <IdeaComment idea={ideaData} settings={setting} />
          </div>
        ) : (
          <CommentsPublicSeccion ideaId={ideaData.id} />
        )}

        <div>
          <ViewSimilarsIdeas id={ideaData.id} settings={setting} />
        </div>
      </div>
    </>
  );
};

export default DetailIdea;
