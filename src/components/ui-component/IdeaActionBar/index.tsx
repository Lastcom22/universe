import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCertificate, faPencil, faEnvelopeSquare, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import ButtonCircle from '../ButtonCircle';

const IdeaActionBar = ({idea}: {idea: IdeaView}) => {

	return <div className='flex flex-row mb-6'>
		<Link href={'/admin'}>
			<ButtonCircle icon={faCertificate}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faPencil}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faEnvelopeSquare}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faShareAlt}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faThumbsUp}/> 
		</Link>
		<Link href={'/admin'}>
			<ButtonCircle icon={faHeart}/> 
		</Link>
	</div>
	
};

export default IdeaActionBar;
