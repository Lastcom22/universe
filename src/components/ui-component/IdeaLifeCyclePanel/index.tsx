import type { IdeaView } from '../Idea';
import IdeaLifeCycle from '../Idea/IdeaLifeCycle';
import type { LifeCycleGroupView } from '../Idea';

const IdeaLifeCyclePanel = ({idea, groupCycles}: {idea: IdeaView, groupCycles:LifeCycleGroupView[]}) => {

	return <div className="rounded border shadow-md bg-white">
		
		<IdeaLifeCycle currentCycle={idea.status.name} groupCycles={groupCycles} />
		<div className="text-xs bg-gray-100 p-4 text-primary">
			{idea.createdAt.toLocaleString('es-ES')}
		</div>
	</div>
	
};

export default IdeaLifeCyclePanel;
