import ContestActionBar from '../ContestActionBar';
import  { type Contest, type Idea, ContestVisibility, Room } from '@prisma/client';
import ContestStatisticsPanel from '../ContestStatisticsPanel';
import Button from '../Button';
import { useTranslations } from 'next-intl';
import ContestStage from '../ContestStage';
import { IdeaView } from '../Idea';
import ContestVisibilityStatus from '@/components/ui-component/ContestVisibilityStatus';
import { ContestProps } from '@/pages/contests/[id]/view';




export type ContestProps = {
	ideas: Idea[],
  room: Room | null
  } & Contest;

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
