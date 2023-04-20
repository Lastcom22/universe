import ContestActionBar from '../ContestActionBar';
import type { Contest } from '@prisma/client';
import ContestStatisticsPanel from '../ContestStatisticsPanel';

const SidebarContestDetail = ({ contest }: { contest: Contest }) => {
  return (
    <>
      <div className="flex w-1/4 flex-col rounded gap-5">
        <ContestActionBar />
        <ContestStatisticsPanel contest={contest} />
      </div>
    </>
  );
};

export default SidebarContestDetail;
