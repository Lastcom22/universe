import type { Room, RoomInvitation, User, Idea } from "@prisma/client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import NameWithInitial from "../NameWithInitial";
import { api } from "@/utils/api";
import Button from "../Button";

interface invitationProps {
    invitation: RoomInvitation & { room: Room, user: User & { ideas: Idea[]} },
} 

// esa es la tarjeta de las solicitudes

const InvitationRoomCard = ({invitation}: invitationProps) => {
    const t = useTranslations('ListRoomInvitation')

    const UpdateRoom = api.room.addUserToRoom.useMutation();
    const RemoveInvitantion = api.invitationRooms.delete.useMutation();

    const deleteInvitation = async (invitation: string) => {
        await RemoveInvitantion.mutateAsync({
            invitationId: invitation
        }).then(() => true).catch(() => false)
    }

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
            <Link href={`users/${invitation.user.id}/view`}>
                <div className="rounded bg-white border-2 hover:shadow-md py-5 px-3">
                    <div className="mb-7 relative">
                        <NameWithInitial classSize="w-16 h-16 py-4 px-6 text-2xl" classNameForName="text-sm pl-2" name={invitation.user.name ?? ''} onlyInitial={true} key={`user-${invitation.user.id}`} />
                        <p className="text-xs text-primary absolute left-20 bottom-6">{invitation?.createdAt.toLocaleDateString('es-ES')}</p>
                        <hr className="w-36 absolute  left-20 bottom-2.5" />
                        <p className="absolute left-20 top-18 text-xs">{`${t('publishedIdeas')} ${invitation.user.ideas?.length ?? '0'}`}</p>
                    </div>
                <div className="flex justify-between px-2 pt-3 border-t-2">
                    <Button label={t('reject')} classButton="text-white bg-red p-1" classSize="p-1" onClick={() => deleteInvitation(invitation.id)} />
                    <Button label={t('approve')} classButton="text-white bg-green-600" classSize="p-1" onClick={() => acceptInvitation()} />
                </div>
            </div>
            </Link>
        </>
    )
};

export default InvitationRoomCard;