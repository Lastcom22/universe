import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCertificate, faPencil, faEnvelopeSquare, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import ButtonCircle from '../ButtonCircle';

const IdeaActionBar = ({idea}: {idea: IdeaView}) => {
	// map??
	return <div className='flex flex-row mb-6 justify-end'>
		<Link href={'#'}>
			<ButtonCircle icon={faCertificate} active={true} /> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faPencil} active={false}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faEnvelopeSquare} active={false}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faShareAlt} active={true}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faThumbsUp} active={true}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faHeart} active={true}/> 
		</Link>
	</div>
	
};

export default IdeaActionBar;
