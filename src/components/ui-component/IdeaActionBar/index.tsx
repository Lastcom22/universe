/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faCertificate, faPencil, faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import type { IdeaView } from '@/components/ui-component/Idea';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { Tooltip } from '@mui/material';
import { api } from '@/utils/api';
import PopoverSocialMedia from '@/components/ui-component/PopoverSocialMedia';
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faVolumeXmark } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import IsAuthorizedEvaluate from '@/utils/evaluationPermissions/permissions';
import type { Session } from 'next-auth';
import { type EdgeConfig } from '@/types/edge_config';
import Loader from '../Loader';
import AuthorizedToEdit from '@/utils/IdeasActions/AuthorizedToEdit';
import AuthorizedToVote from '@/utils/IdeasActions/AuthorizedToVote';

const IdeaActionBar = ({
  idea,
  settings,
  session,
  sendNotifications
}: { idea: IdeaView; settings: EdgeConfig; session: Session } & WithNotificationProps) => {
  const router = useRouter();
  const user = session.user;

  //settings
  const ALLOW_AUTOVOTES = settings.votes.allow_autovotes === 'true';
  const SendToUser = settings.features_activation.send_to_friend === 'true';

  const ideaCreatedByCurrentUser = idea.createdById === user.id;

  const voteAllow = ideaCreatedByCurrentUser ? ALLOW_AUTOVOTES : true;

  const { data: userMe } = api.users.me.useQuery();

  const {
    data: ideaToUser,
    isLoading: ideaToUserIsLoading,
    refetch: refetchUser
  } = api.ideaToUser.get.useQuery({ userId: user.id, ideaId: idea.id });

  const t = useTranslations('IdeaDetail');
  const voteIdea = api.ideaToUser.addVote.useMutation();
  const likeIdea = api.ideaToUser.addLike.useMutation();
  const silenceIdea = api.ideaSubscription.doSilence.useMutation();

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
      voteIdea
        .mutateAsync({
          id: idea.id
        })
        .then((val) => {
          sendNotifications();
          return val;
        })
        .then(() => {
          refetchUser();
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };
  const doLike = () => {
    if (user) {
      likeIdea
        .mutateAsync({
          id: idea.id,
          likeActivated: ideaToUser?.hasLiked as boolean
        })
        .then(() => {
          refetchUser();
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const doSilence = () => {
    if (user) {
      silenceIdea
        .mutateAsync({
          ideaId: idea.id
        })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  if (ideaToUserIsLoading || !userMe) return <Loader />;

  const EditIdea = AuthorizedToEdit({ idea: idea, user: userMe });
  const AuthorizedvoteIdea = AuthorizedToVote({ idea: idea, user: userMe, hasVoted: ideaToUser?.hasVoted ?? false, AUTOVOTES: voteAllow });

  return (
    <>
      <div className="fixed bottom-0 right-0 z-20 my-2 -mb-1 flex w-full flex-row justify-center bg-white p-3 max-sm:gap-3 sm:static sm:z-0 sm:mb-2 sm:justify-end sm:bg-transparent sm:p-0">
        {IsAuthorizedEvaluate(idea, userMe) && (
          <Tooltip title={t('manage')}>
            <Link href={`/admin/expert-area?evaluate=${idea.id}`}>
              <ButtonCircle
                ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
                ideaViewClass={true}
                onlyOnceClick={false}
                icon={faCertificate as IconProp}
              />
            </Link>
          </Tooltip>
        )}
        {EditIdea.message && (
          <Tooltip title={t(EditIdea.message)}>
            <Link href={EditIdea.Authorized ? `/ideas/${idea.id}/update` : '#'}>
              <ButtonCircle
                ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
                ideaViewClass={true}
                onlyOnceClick={false}
                icon={faPencil as IconProp}
                active={!EditIdea.Authorized}
              />
            </Link>
          </Tooltip>
        )}

        {SendToUser && (
          <>
            <PopoverSocialMedia idea={idea} anchorEl={anchorEl} open={openPopover} closePopover={handleClosePopover} />
            <Tooltip title={t('share')}>
              <div>
                <ButtonCircle
                  ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
                  ideaViewClass={true}
                  onlyOnceClick={false}
                  icon={faShareAlt as IconProp}
                  active={false}
                  onClick={handleClickPopover}
                />
              </div>
            </Tooltip>
          </>
        )}
        {AuthorizedvoteIdea.message && (
          <Tooltip title={t(AuthorizedvoteIdea.message)}>
            <div>
              <ButtonCircle
                ideaCardClass={`bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white`}
                ideaViewClass={true}
                classActive={`${ideaToUser?.hasVoted ? `hover:cursor-no-drop bg-secondaryDark text-white` : ''} ${
                  !AuthorizedvoteIdea.Authorized ? 'hover:cursor-no-drop' : ''
                }  `}
                onlyOnceClick={false}
                icon={faThumbsUp as IconProp}
                active={!AuthorizedvoteIdea.Authorized}
                onClick={AuthorizedvoteIdea.Authorized ? doVote : undefined}
              />
            </div>
          </Tooltip>
        )}
        <Tooltip title={`${ideaToUser?.hasLiked ? t('UnMarkFavorite') : t('favorite')}`}>
          <div>
            <ButtonCircle
              ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
              ideaViewClass={true}
              onlyOnceClick={false}
              classActive={`${ideaToUser?.hasLiked ? 'bg-secondaryDark text-white' : ''} `}
              icon={faHeart as IconProp}
              active={ideaToUser?.hasLiked}
              onClick={doLike}
            />
          </div>
        </Tooltip>
      </div>
      {ideaToUser?.hasVoted ||
        (ideaToUser?.hasLiked && (
          <button className="mb-6 flex flex-row justify-end text-xs hover:cursor-pointer" onClick={doSilence}>
            {t('mute-notifications')}
            <span className="px-2">
              <FontAwesomeIcon icon={faVolumeXmark as IconProp} />
            </span>
          </button>
        ))}
    </>
  );
};

export default withNotification(IdeaActionBar);
