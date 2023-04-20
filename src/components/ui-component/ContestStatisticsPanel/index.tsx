import type { Contest } from '@prisma/client';
import ContestStatisticsBar from '../ContestStatisticsBar';

const ContestStatisticsPanel = ({contest} : { contest: Contest}) => {

	return <>
		<div className="rounded border shadow-md bg-white mb-5 py-5">
			<ContestStatisticsBar contest={contest} size="lg" textBlack detailView/>
		</div>
	</>
};

export default ContestStatisticsPanel;
