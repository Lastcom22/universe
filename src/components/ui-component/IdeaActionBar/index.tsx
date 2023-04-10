import { faCertificate, faPencil, faEnvelopeSquare, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import type { IdeaToUserView } from '../Idea';
import ButtonCircle from '../ButtonCircle';
import { Tooltip } from '@mui/material';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';

const IdeaActionBar = ({idea, ideaToUser}: {idea: IdeaView, ideaToUser?: IdeaToUserView}) => {

	const { data } = useSession();
	const user = data?.user;
	const voteIdea = api.ideaToUser.addVote.useMutation()
	const likeIdea = api.ideaToUser.addLike.useMutation()

	const doVote = () => {
		if (!user) {
			return false
		}
		else {
			voteIdea.mutate({
				id: idea.id,
				userId: user.id,
			});
		}
		
	};
	const doLike = () => {
		if (!user) {
			return false
		}
		else {
			likeIdea.mutate({
				id: idea.id,
				userId: user.id,
				likeActivated: ideaToUser?.hasLiked as boolean
			});
		}
	};
	
	// map??
	return <div className='flex flex-row mb-6 justify-end'>
		<Tooltip title="Gestionar">
			<Link href={'#'}>
				<ButtonCircle onlyOnceClick={false} icon={faCertificate} active={true} /> 
			</Link>
		</Tooltip>
		<Tooltip title="Editar">
			<Link href={'/admin'}>
				<ButtonCircle onlyOnceClick={false} icon={faPencil} active={false}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Suscribirse">
			<Link href={'/admin'}>
				<ButtonCircle onlyOnceClick={false} icon={faEnvelopeSquare} active={false}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Compartir vía...">
			<Link href={'/admin'}>
				<ButtonCircle onlyOnceClick={false} icon={faShareAlt} active={true}/> 
			</Link>
		</Tooltip>
		<Tooltip title="Votar idea">
				<ButtonCircle onlyOnceClick={true} icon={faThumbsUp} active={!!ideaToUser?.hasVoted} onClick={doVote}/> 
		</Tooltip>
		<Tooltip title="Marcar como favorita">
				<ButtonCircle onlyOnceClick={false} icon={faHeart} active={!!ideaToUser?.hasLiked} onClick={doLike}/> 
		</Tooltip>
	</div>
	
};

export default IdeaActionBar;
