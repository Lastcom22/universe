/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faCertificate, faPencil, faEnvelopeSquare, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import type { IdeaToUserView } from '../Idea';
import ButtonCircle from '../ButtonCircle';
import { Tooltip } from '@mui/material';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';
import PopoverSocialMedia from '../PopoverSocialMedia';
import React from 'react';
import Loader from '../Loader';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faVolumeXmark } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';

const IdeaActionBar = ({idea, ideaToUser}: {idea: IdeaView, ideaToUser?: IdeaToUserView}) => {

	const t = useTranslations("IdeaDetail");
	const { data } = useSession();
	const user = data?.user;
	const voteIdea = api.ideaToUser.addVote.useMutation()
	const likeIdea = api.ideaToUser.addLike.useMutation()
	const silenceIdea = api.ideaSubscription.doSilence.useMutation();

	const [openPopover, setOpenPopover] = React.useState(false);
	const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

	const { data:  ideaSubscription, isLoading, refetch } = api.ideaSubscription.getSubscriptionsIdeaUser.useQuery({ ideaId: idea.id , userId: user!.id});


	if (isLoading) {
        return <Loader />;
    }
	
	const handleClickPopover = (e: React.MouseEvent<HTMLButtonElement>) => {
		setAnchorEl(e.currentTarget);
		setOpenPopover(true);
	  };

	const handleClosePopover = () => {
		setAnchorEl(null);
		setOpenPopover(false);
	  };

	const doVote = () => {
		if (user) {
			voteIdea.mutate({
				id: idea.id,
				userId: user.id,
			});
		}
		
	};
	const doLike = () => {
		if (user) {
			likeIdea.mutate({
				id: idea.id,
				userId: user.id,
				likeActivated: ideaToUser?.hasLiked as boolean
			});
		}
	};
	const doSilence = () => {
		if (user) {
			silenceIdea.mutate({
				ideaId: idea.id,
				userId: user.id,
			});
		}
	};
	
	return (
	<>
		<div className='flex flex-row mb-2 justify-end'>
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
			<PopoverSocialMedia idea={idea} anchorEl={anchorEl} open={openPopover} closePopover={handleClosePopover} />
			<ButtonCircle onlyOnceClick={false} icon={faShareAlt} active={true} onClick={handleClickPopover}/> 
			<Tooltip title="Votar idea">
					<ButtonCircle onlyOnceClick={true} icon={faThumbsUp} active={!!ideaToUser?.hasVoted} onClick={doVote}/> 
			</Tooltip>
			<Tooltip title="Marcar como favorita">
					<ButtonCircle onlyOnceClick={false} icon={faHeart} active={!!ideaToUser?.hasLiked} onClick={doLike}/> 
			</Tooltip>
		</div>
		{ ideaToUser?.hasVoted || ideaToUser?.hasLiked &&
			<div className='flex flex-row mb-6 justify-end text-xs hover:cursor-pointer' onClick={doSilence}>
				{t("mute-notifications")} 
				<span className='px-2'><FontAwesomeIcon icon={faVolumeXmark} /></span>
			</div>
		}
	</>
	)
	
};

export default IdeaActionBar;
