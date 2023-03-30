import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import type { IdeaView } from '../Idea';

const IdeaStatisticsBar = ({idea}: {idea: IdeaView}) => {

	return <div className="rounded border shadow-md bg-white p-2 mb-5">Clases de kizomba</div>
	
};

export default IdeaStatisticsBar;
