import ContestActionBar from '@/components/ui-component/ContestActionBar';
import  { ContestVisibility } from '@prisma/client';
import ContestStatisticsPanel from '@/components/ui-component/ContestStatisticsPanel';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import ContestStage from '@/components/ui-component/ContestStage';
import ContestVisibilityStatus from '@/components/ui-component/ContestVisibilityStatus';
import { type ContestProps } from '@/components/contest/DetailContest';

const SidebarContestDetail = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  const now = new Date();
  const endDate = contest.voteDate ?? contest.deliberationDate ?? contest.endDate

  return (
    <>
      <div className="flex w-1/4 flex-col gap-5 rounded">
        <ContestActionBar />
        
        {contest.startDate <= now && endDate >= now && <Button classButton="w-full text-white" label={t('button')} />}
        <ContestStatisticsPanel contest={contest} />
        <ContestStage contest={contest} />
        {(contest.visibility === ContestVisibility.PRIVATE || !!contest.roomId) && <ContestVisibilityStatus contest={contest}/>}
        
      </div>
    </>
  );
};

export default SidebarContestDetail;
