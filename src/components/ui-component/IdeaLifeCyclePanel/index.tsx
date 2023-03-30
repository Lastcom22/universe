import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import type { IdeaView } from '../Idea';

const IdeaLifeCyclePanel = ({idea}: {idea: IdeaView}) => {

	return <div className="rounded border shadow-md bg-white p-2">Todo a 5€</div>
	
};

export default IdeaLifeCyclePanel;
