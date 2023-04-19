import IdeaActionBar from '../IdeaActionBar';
import IdeaInfoCreatedPanel from '../IdeaInfoCreatedPanel';
import IdeaLifeCyclePanel from '../IdeaLifeCyclePanel';
import type { IdeaProps } from '../Idea';
import IdeaStatisticsPanel from '../IdeaStatisticsPanel';

const SidebarContestDetail = ({idea, lifeCycleGroup, ideaToUser}: IdeaProps) => {

	return <div className="w-1/4 rounded flex flex-col">
		<IdeaActionBar idea={idea} ideaToUser={ideaToUser} />
		<IdeaStatisticsPanel idea={idea} />
		<IdeaInfoCreatedPanel idea={idea}/>
		<IdeaLifeCyclePanel idea={idea} groupCycles={lifeCycleGroup}/>
	</div>
	
};

export default SidebarContestDetail;