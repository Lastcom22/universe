/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faCertificate, faPencil, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '@/components/ui-component/Idea';
import type { IdeaToUserView } from '@/components/ui-component/Idea';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { Tooltip } from '@mui/material';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';
import PopoverSocialMedia from '@/components/ui-component/PopoverSocialMedia';
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faVolumeXmark } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { type WithPermissionProps } from '@/hof/withPermission';
import { useRouter } from 'next/router';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';

const IdeaActionBar = ({ idea, ideaToUser, callbackUser, checkPermission, sendNotifications }: { idea: IdeaView, ideaToUser?: IdeaToUserView, callbackUser: () => void } & WithPermissionProps & WithNotificationProps) => {

	// TODO: HACER ESTO BIEN
	const router = useRouter()
	//

	const t = useTranslations("IdeaDetail");
	const { data } = useSession();
	const user = data?.user;
	const voteIdea = api.ideaToUser.addVote.useMutation()
	const likeIdea = api.ideaToUser.addLike.useMutation()
	const silenceIdea = api.ideaSubscription.doSilence.useMutation()

	const [openPopover, setOpenPopover] = React.useState(false);
	const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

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

			voteIdea.mutateAsync({
				id: idea.id,
				userId: user.id
			}).then((val) => {
				sendNotifications();
				return val;
			})
				.then(() => {
					callbackUser()
				}).catch((err) => {
					console.log(err)
				});
		}
	};
	const doLike = () => {
		if (user) {
			likeIdea.mutateAsync({
				id: idea.id,
				userId: user.id,
				likeActivated: ideaToUser?.hasLiked as boolean
			}).then(() => {
				router.reload()
			}).catch((err) => {
				console.log(err)
			});
		}
	};

	const doSilence = () => {
		if (user) {
			silenceIdea.mutateAsync({
				ideaId: idea.id,
				userId: user.id,
			}).then(() => {
				router.reload()
			}).catch((err) => {
				console.log(err)
			});
		}
	};
	const isAllowedToUpdate = checkPermission('update_idea')
	return (
		<>
			<div className='flex flex-row mb-2 sm:justify-end sm:p-0 sm:z-0 sm:bg-transparent max-sm:gap-3 my-2 sm:static fixed right-0 p-3 bg-white bottom-0 w-full justify-center z-10'>
				<Tooltip title="Gestionar">
					<Link href={'#'}>
						<ButtonCircle ideaCardClass="bg-white text-secondary" ideaViewClass={true} onlyOnceClick={false} icon={faCertificate as IconProp} active={true} />
					</Link>
				</Tooltip>
				{isAllowedToUpdate && <Tooltip title="Editar">
					<Link href={`/ideas/${idea.id}/update`}>
						<ButtonCircle ideaCardClass="bg-white text-secondary" ideaViewClass={true} onlyOnceClick={false} icon={faPencil as IconProp} active={false} />
					</Link>
				</Tooltip>}
				<PopoverSocialMedia className="p-2" idea={idea} anchorEl={anchorEl} open={openPopover} closePopover={handleClosePopover} />

				<ButtonCircle ideaCardClass="bg-white text-secondary" ideaViewClass={true} onlyOnceClick={false} icon={faShareAlt as IconProp} active={false} onClick={handleClickPopover} />
				<Tooltip title="Votar idea">
					<ButtonCircle ideaCardClass="bg-white text-secondary" ideaViewClass={true} onlyOnceClick={false} icon={faThumbsUp as IconProp} active={!!ideaToUser?.hasVoted} onClick={!ideaToUser?.hasVoted ? doVote : undefined} />
				</Tooltip>
				<Tooltip title="Marcar como favorita">
					<ButtonCircle ideaCardClass="bg-white text-secondary" ideaViewClass={true} onlyOnceClick={false} icon={faHeart as IconProp} active={!!ideaToUser?.hasLiked} onClick={doLike} />
				</Tooltip>
			</div>
			{ideaToUser?.hasVoted || ideaToUser?.hasLiked &&
				<div className='flex flex-row mb-6 justify-end text-xs hover:cursor-pointer' onClick={doSilence}>
					{t("mute-notifications")}
					<span className='px-2'><FontAwesomeIcon icon={faVolumeXmark as IconProp} /></span>
				</div>

			}
		</>
	)

};

export default withNotification(IdeaActionBar);
