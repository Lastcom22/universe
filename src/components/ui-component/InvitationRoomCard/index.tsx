/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import type { Room, RoomInvitation, User, Idea } from "@prisma/client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import NameWithInitial from "../NameWithInitial";
import { api } from "@/utils/api";
import Button from "../Button";

interface invitationProps {
    invitation: RoomInvitation & { room: Room, user: User & { ideas: Idea[]} },
} 

const InvitationRoomCard = ({invitation}: invitationProps) => {
    const t = useTranslations('ListRoomInvitation')

    const UpdateRoom = api.room.addUserToRoom.useMutation();
    const RemoveInvitantion = api.invitationRooms.delete.useMutation();

    const deleteInvitation = async (invitation: string) => {
        await RemoveInvitantion.mutateAsync({
            invitationId: invitation
        }).then(() => true).catch(() => false)
    }

    const now: number = Date.now();
    const timeAgo: number = invitation.createdAt.getTime();

    const invitationDaysAgo = (now - timeAgo) /1000 /60 /60 /24

    const acceptInvitation = async () => {

        await UpdateRoom.mutateAsync({
            id: invitation.roomId,
            user: invitation.userId
        })
        .then(() => deleteInvitation(invitation.id))
        .catch((err) => console.log(err))
    }

    return(
        <>
            <div className="rounded bg-white border-2 hover:shadow-md py-5 px-3">
                <Link href={`users/${invitation.user.id}/view`}>
                    <div className="relative">
                        <NameWithInitial classSize="w-16 h-16 py-4 px-6 text-2xl" classNameForName="text-sm pl-2" name={invitation.user.name ?? ''} onlyInitial={true} key={`user-${invitation.user.id}`} />
                        <p className="text-xs text-primary absolute left-20 bottom-6">{`${t('sinceInvitation')} ${Math.trunc(invitationDaysAgo)} ${t('timeInvitation')} `}</p>
                        <hr className="w-36 absolute  left-20 bottom-4 border-slate-100" />
                        <p className="absolute left-20 top-16 text-xs ">{`${t('publishedIdeas')} ${invitation.user.ideas?.length ?? '0'}`}</p>
                    </div>
                </Link>
                <div className="flex justify-between px-2 pt-3 border-t-2 mt-6">
                    <Button  label={t('reject')} classButton="text-white p-1 w-20" classSize="p-1" onClick={() => void deleteInvitation(invitation.id)} /> 
                    <Button label={t('approve')} classButton="text-white w-20" classSize="p-1" onClick={() => void acceptInvitation()} />
                </div>
            </div>
        </>
    )
};

export default InvitationRoomCard;