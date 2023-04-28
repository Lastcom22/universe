import ContestStatisticsBar from '../ContestStatisticsBar';
import type { ContestProps } from '@/pages/contests/[id]/view'; 

const ContestStatisticsPanel = ({ contest }: { contest: ContestProps }) => {
  return (
    <>
      <div className="rounded border bg-white py-5 shadow-md">
        <ContestStatisticsBar contest={contest} size="lg" textBlack />
      </div>
    </>
  );
};

export default ContestStatisticsPanel;
