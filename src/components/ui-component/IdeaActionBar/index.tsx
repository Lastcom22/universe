import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCertificate, faPencil, faEnvelopeSquare, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import type { IdeaToUserView } from '../Idea';
import ButtonCircle from '../ButtonCircle';
import { Tooltip } from '@mui/material';

const IdeaActionBar = ({idea, ideaToUser}: {idea: IdeaView, ideaToUser: IdeaToUserView}) => {


	
	// map??
	return <div className='flex flex-row mb-6 justify-end'>
		<Tooltip title="Gestionar">
			<Link href={'#'}>
				<ButtonCircle icon={faCertificate} active={true} /> 
			</Link>
		</Tooltip>
		<Tooltip title="Editar">
			<Link href={'/admin'}>
				<ButtonCircle icon={faPencil} active={false}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Suscribirse">
			<Link href={'/admin'}>
				<ButtonCircle icon={faEnvelopeSquare} active={false}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Compartir vía...">
			<Link href={'/admin'}>
				<ButtonCircle icon={faShareAlt} active={true}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Votar idea">
			<Link href={'/admin'}>
				<ButtonCircle icon={faThumbsUp} active={true}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Marcar como favorita">
			<Link href={'/admin'}>
				<ButtonCircle icon={faHeart} active={ideaToUser?.hasLiked}/> 
			</Link>
		</Tooltip>
	</div>
	
};

export default IdeaActionBar;
