import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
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
