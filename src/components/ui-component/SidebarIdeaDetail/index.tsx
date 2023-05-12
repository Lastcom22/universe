import IdeaActionBar from '../IdeaActionBar';
import IdeaInfoCreatedPanel from '../IdeaInfoCreatedPanel';
import IdeaLifeCyclePanel from '../IdeaLifeCyclePanel';
import type { IdeaProps } from '../Idea';
import IdeaStatisticsPanel from '../IdeaStatisticsPanel';
import { type WithPermissionProps } from '@/hof/withPermission';

const SidebarIdeaDetail = ({idea, lifeCycleGroup, ideaToUser, checkPermission}: IdeaProps & WithPermissionProps) => {

	return <div className="w-1/4 rounded flex flex-col">
		<IdeaActionBar idea={idea} ideaToUser={ideaToUser} checkPermission={checkPermission}/>
		<IdeaStatisticsPanel idea={idea} />
		<IdeaInfoCreatedPanel idea={idea}/>
		<IdeaLifeCyclePanel idea={idea} groupCycles={lifeCycleGroup}/>
	</div>
	
};

export default SidebarIdeaDetail;
