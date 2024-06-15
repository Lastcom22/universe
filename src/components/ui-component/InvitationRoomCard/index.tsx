/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import type { Room, RoomInvitation, User, Idea, UserDetails } from "@prisma/client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import NameWithInitial from "../NameWithInitial";
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { api } from "@/utils/api";
import Button from "../Button";
import { type EdgeConfig } from "@/types/edge_config";
import NameUser from "@/utils/formatUserName/nameFormat";
import { FormatRelativeDate } from "@/utils/dates/newDateFormat";
import useUserLanguage from "@/hooks/useUserLanguage";
interface InvitationProps {
    invitation: RoomInvitation & { room: Room, user: (User & { ideas: Idea[]; details?: UserDetails | null}) },
    refetch: () => Promise<void>
    settings: EdgeConfig;
}

const InvitationRoomCard = ({invitation, settings, refetch, sendNotifications}: InvitationProps & WithNotificationProps) => {
    const t = useTranslations('ListRoomInvitation');
    const langUser = useUserLanguage();

    const updateRoom = api.room.addUserToRoom.useMutation();
    const manageInvitation = api.invitationRooms.manage.useMutation();

    const deleteInvitation = (invitation: string, MangeDelete?: boolean) => {
        manageInvitation.mutateAsync({
            invitationId: invitation,
            MangeDelete: MangeDelete
        })
        .then(()=> {
            sendNotifications()
            refetch().catch((e) => console.log(e))
        }).catch((err) => console.log(err))
    }

    const acceptInvitation = () => {
        updateRoom.mutateAsync({
            id: invitation.roomId,
            user: invitation.userId
        })
        .then(() => {
            deleteInvitation(invitation.id)
            sendNotifications()
        })
        .catch((err) => console.log(err))
    }

    const imageUser = invitation.user.details?.image ?? invitation.user.image;

    return(
        <>
            <div className="rounded bg-white border-2 hover:shadow-md py-5 px-3">
                <Link href={`/users/${invitation.user.id}/view`}>
                <p className="w-36 absolute border-slate-100 ml-12 flex justify-end items-end mx-auto">{NameUser(invitation.user, settings, true)}</p>
                    <div className="relative">
                        <NameWithInitial image={imageUser} classSize={`${!imageUser ? 'py-4 px-6' : ''} w-16 h-16 text-2xl`} classNameForName="text-sm pl-2" name={NameUser(invitation.user, settings, true)} onlyInitial={true} key={`user-${invitation.user.id}`} />
                        <p className="text-xs text-primary absolute left-20 bottom-6">{FormatRelativeDate(invitation.createdAt as unknown as string, langUser[1] === 'EN')}</p>
                        <hr className="w-36 absolute  left-20 bottom-4 border-slate-100" />
                        <p className="absolute left-20 top-16 text-xs ">{`${t('publishedIdeas')} ${invitation.user.ideas?.length ?? '0'}`}</p>
                    </div>
                </Link>
                {!invitation.managed && 
                    <div className="flex justify-between px-2 pt-3 border-t-2 mt-6">
                        <Button  label={t('reject')} classButton="text-white p-1 w-20" classSize="p-1" onClick={() => deleteInvitation(invitation.id, true)} /> 
                        <Button label={t('approve')} classButton="text-white w-20" classSize="p-1" onClick={() => acceptInvitation()} />
                    </div>
                }
            </div>
        </>
    )
};

export default withNotification(InvitationRoomCard);