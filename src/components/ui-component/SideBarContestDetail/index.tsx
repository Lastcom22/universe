import ContestActionBar from '@/components/ui-component/ContestActionBar';
import { ContestVisibility } from '@prisma/client';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import ContestStage from '@/components/ui-component/ContestStage';
import ContestVisibilityStatus from '@/components/ui-component/ContestVisibilityStatus';
import { type ContestProps } from '@/components/contest/DetailContest';
import ContestStatisticsBar from '@/components/ui-component/ContestStatisticsBar';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useRouter } from 'next/router';

const SidebarContestDetail = ({ contest, getLanguageId }: { contest: ContestProps } & WithLanguageProps) => {
  const t = useTranslations('Contest');
  const router = useRouter();
  const now = new Date();
  const endDate = contest.voteDate ?? contest.deliberationDate ?? contest.endDate;
  const goToCreateIdea = () => {
    router.push(`/ideas/create?contestId=${contest.id}`).catch((err) => console.log(err))
  }

  return (
    <>
      <div className="flex w-1/4 flex-col gap-5 rounded max-sm:w-full">
        <ContestActionBar contest={contest} />

        {contest.startDate <= now && endDate >= now && <Button onClick={() => goToCreateIdea()} classButton="w-full text-white" label={t('button')} />}
        <div className="rounded border bg-white py-5 shadow-md">
          <ContestStatisticsBar contest={contest} size="lg" textBlack />
        </div>
        <ContestStage contest={contest} />
        {(contest.visibility === ContestVisibility.PRIVATE || !!contest.roomId) && <ContestVisibilityStatus contest={contest} getLanguageId={getLanguageId} />}
      </div>
    </>
  );
};

export default SidebarContestDetail;
