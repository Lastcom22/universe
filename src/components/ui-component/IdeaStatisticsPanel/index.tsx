import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import type { IdeaView } from '../Idea';

const IdeaStatisticsBar = ({idea}: {idea: IdeaView}) => {

	return (
		<div className="rounded border shadow-md bg-white p-2 mb-5 flex flex-row justify-end">
			<div><FontAwesomeIcon icon={faEye} size="lg" /> {idea.totalViews}</div>
			<div><FontAwesomeIcon icon={faComment} size="lg" /> {idea.totalComments}</div>
			<div><FontAwesomeIcon icon={faThumbsUp} size="lg" /> {idea.totalLikes} </div>
		</div>
	);
};

export default IdeaStatisticsBar;
