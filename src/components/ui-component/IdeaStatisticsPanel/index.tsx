import type { IdeaView } from '../Idea';
import IdeaStatisticsBar from '../IdeaStatisticsBar';

const IdeaStatisticsPanel = ({idea} : { idea: IdeaView}) => {

	return <>
		<div className="rounded border shadow-md bg-white mb-5 py-3">
			<IdeaStatisticsBar idea={idea} size="lg" textBlack detailView/>
		</div>
	</>
};

export default IdeaStatisticsPanel;
