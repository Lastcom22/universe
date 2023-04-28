import ContestActionBar from '../ContestActionBar';
import  { type Contest, type Idea, ContestVisibility} from '@prisma/client';
import ContestStatisticsPanel from '../ContestStatisticsPanel';
import Button from '../Button';
import { useTranslations } from 'next-intl';
import ContestStage from '../ContestStage';
import { IdeaView } from '../Idea';
import ContestVisibilityStatus from '@/components/ui-component/ContestVisibilityStatus';
import { ContestProps } from '@/pages/contests/[id]/view';

const SidebarContestDetail = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  const now = new Date();

  return (
    <>
      <div className="flex w-1/4 flex-col gap-5 rounded">
        <ContestActionBar />
        {!!contest.voteDate || !!contest.deliberationDate ? "aa": "eee"}
        {contest.startDate <= now && contest.endDate >= now && <Button classButton="w-full text-white" label={t('button')} />}
        <ContestStatisticsPanel contest={contest} />
        <ContestStage contest={contest} />
        {(contest.visibility === ContestVisibility.PRIVATE || !!contest.roomId) && <ContestVisibilityStatus contest={contest}/>}
        
      </div>
    </>
  );
};

export default SidebarContestDetail;
