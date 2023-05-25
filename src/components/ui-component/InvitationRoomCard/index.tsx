import type { Room, RoomInvitation, User } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import NameWithInitial from "../NameWithInitial";

interface invitationProps {
    invitation: RoomInvitation & { room: Room, user: User }    
} 

// esa es la tarjeta de las solicitudes

const InvitationRoomCard = ({invitation}: invitationProps) => {
    const t = useTranslations('ListRoomInvitation')

    return(
        <>
            <Link href={`users/${invitation.user.id}/view`}>
                <div className="rounded bg-white border-2 hover:shadow-md">
                    <NameWithInitial classSize="w-16 h-16 py-4 px-6 text-[22px]" classNameForName="text-[17px] pl-5" name={invitation.user.name ?? ''} onlyInitial={true} key={`user-${invitation.user.id}`} />
                </div>
            </Link>
        </>
    )
};

export default InvitationRoomCard;