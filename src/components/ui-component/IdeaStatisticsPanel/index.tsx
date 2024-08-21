import type { IdeaView } from '@/components/ui-component/Idea';
import IdeaStatisticsBar from '@/components/ui-component/IdeaStatisticsBar';

const IdeaStatisticsPanel = ({idea} : { idea: IdeaView}) => {

	return <>
		<div className="rounded border shadow-md bg-white mb-5 py-3">
			<IdeaStatisticsBar idea={idea} size="lg" color='#ffffff' detailView/>
		</div>
	</>
};

export default IdeaStatisticsPanel;
