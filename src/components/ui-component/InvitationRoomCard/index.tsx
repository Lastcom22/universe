/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import type { Room, RoomInvitation, User, Idea } from "@prisma/client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import NameWithInitial from "../NameWithInitial";
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { api } from "@/utils/api";
import Button from "../Button";
interface InvitationProps {
    invitation: RoomInvitation & { room: Room, user: User & { ideas: Idea[]} },
    refetch: () => Promise<void>
} 

const InvitationRoomCard = ({invitation, refetch, sendNotifications}: InvitationProps & WithNotificationProps) => {
    const t = useTranslations('ListRoomInvitation')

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

    const now: number = Date.now();
    const timeAgo: number = invitation.createdAt.getTime();

    const invitationDaysAgo = (now - timeAgo) /1000 /60 /60 /24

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
    
    console.log(invitation.user.name)
    return(
        <>
            <div className="rounded bg-white border-2 hover:shadow-md py-5 px-3">
                <Link href={`users/${invitation.user.id}/view`}>
                <p className="w-36 absolute border-slate-100 ml-8 flex justify-end items-end mx-auto">{invitation.user.name}</p>
                    <div className="relative">
                        <NameWithInitial classSize="w-16 h-16 py-4 px-6 text-2xl" classNameForName="text-sm pl-2" name={invitation.user.name ?? ''} onlyInitial={true} key={`user-${invitation.user.id}`} />
                        <p className="text-xs text-primary absolute left-20 bottom-6">{`${t('sinceInvitation')} ${Math.trunc(invitationDaysAgo)} ${t('timeInvitation')} `}</p>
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