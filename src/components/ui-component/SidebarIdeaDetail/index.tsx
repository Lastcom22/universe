import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import IdeaActionBar from '../IdeaActionBar';
import IdeaStatisticsBar from '../IdeaStatisticsPanel';
import IdeaInfoCreatedPanel from '../IdeaInfoCreatedPanel';
import IdeaLifeCyclePanel from '../IdeaLifeCyclePanel';

const SidebarIdeaDetail = ({idea}: {idea: IdeaView}) => {

	return <div className="w-1/4 rounded flex flex-col">
		<IdeaActionBar idea={idea}/>
		<IdeaStatisticsBar idea={idea}/>
		<IdeaInfoCreatedPanel idea={idea}/>
		<IdeaLifeCyclePanel idea={idea}/>
	</div>
	
};

export default SidebarIdeaDetail;
