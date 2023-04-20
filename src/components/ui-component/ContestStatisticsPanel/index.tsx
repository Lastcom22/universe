import ContestStatisticsBar from '../ContestStatisticsBar';
import type { ContestProps } from '../SideBarContestDetail';

const ContestStatisticsPanel = ({ contest }: { contest: ContestProps }) => {
  return (
    <>
      <div className="mb-5 rounded border bg-white py-5 shadow-md">
        <ContestStatisticsBar contest={contest} size="lg" textBlack />
      </div>
    </>
  );
};

export default ContestStatisticsPanel;
