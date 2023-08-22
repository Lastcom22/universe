import { faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import type { IdeaToUserView } from '@/components/ui-component/Idea';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { Tooltip } from '@mui/material';
import type { IdeaView } from '@/components/ui-component/Idea';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';

const IdeaLikeButton = ({ idea, ideaToUser, sendNotifications }: { idea: IdeaView, ideaToUser?: IdeaToUserView } & WithNotificationProps) => {

    const router = useRouter()
    const { data } = useSession();

    const user = data?.user;
    const voteIdea = api.ideaToUser.addVote.useMutation();

    const doVote = () => {
        if (user) {
            voteIdea.mutateAsync({
                id: idea.id,
                userId: user.id,
                voteActivated: ideaToUser?.hasVoted as boolean
            }).then((val) => {
                sendNotifications();
                return val;
            })
                .then(() => {
                    router.reload()
                }).catch((err) => {
                    console.log(err)
                });
        }
    };

    return (
        <>
            <Tooltip title="Votar idea">
                <ButtonCircle onlyOnceClick={false} icon={faThumbsUp as IconProp} active={!!ideaToUser?.hasVoted} onClick={doVote} />
            </Tooltip>
        </>
    )
};

export default withNotification(IdeaLikeButton);