import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faUsers, faComment } from '@fortawesome/free-solid-svg-icons';
import type { RoomProps } from '@/components/room/ViewRoom';
import Image from 'next/image';
import Link from 'next/link';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Button from '../Button';
import { useRouter } from 'next/router';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo, useState } from 'react';
import { useSession } from "next-auth/react";;
import { RoomAccess, RoomInvitation } from "@prisma/client";
import { api } from "@/utils/api";

const RoomCard = ({ room, invitations, getLanguageId }: { room: RoomProps, invitations: RoomInvitation[] } & WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('RoomList');
  const { data: userSession } = useSession();
  
  if(!userSession) return null;
  const [petitionButtton, setPetitionButton] = useState(invitations.map((invitation) => invitation.userId).includes(userSession?.user.id))

  const goToRoom = (id: string) => {
    void router.push(`/rooms/${id}/view`);
  };

  const roomAccessTypeText = {
    DIRECT: 'roomAccess.direct',
    INVITATION: 'roomAccess.invitation',
    PETITION: 'roomAccess.petition'
  };

  const petition = api.invitationRooms.create.useMutation();

  const language = getLanguageId();
  const roomInfo = useMemo(() => room?.roomInfo.find((x) => x.languageId === language) || room?.roomInfo[0], [language, room]);

  const accessPetition = async (roomId: string, userId: string) => {
        await petition.mutateAsync({
            roomId: roomId,
            userId: userId,
            type: RoomAccess.PETITION
        })
        .then(() => setPetitionButton(true))
        .catch((err) => console.log(err))
    }
    
    return (
        <div className="rounded shadow-md bg-white border relative">
            <div className="relative h-64 overflow-hidden bg-cover bg-center">
                <Link href={`/rooms/${room.id ?? ''}/view`}>
                    <Image alt={roomInfo?.name ?? ''} src={room.image || '/assets/images/pollo-lolo.jpg'} width={600} height={0} className="w-full" />
                    <div className="absolute top-2 rounded">
                        <FontAwesomeIcon icon={faComment} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
                    </div>
                </Link>
            </div>
            <div className="bg-primary label-text absolute text-white top-60 p-1 rounded right-1">
                {t(roomAccessTypeText[room.access])}
            </div>
            <div className="py-8 pl-3 mb-8">
                <h3 className="text-secondary mb-5">{roomInfo?.name}</h3>
                <HTMLEllipsis unsafeHTML={roomInfo?.description ?? ''} maxLine={2} ellipsis='...' basedOn='letters' className="mb-10"/>
            </div>
            <div className="text-sm grid border-t-slate-400 grid-cols-2 bg-slate-100 py-4 px-4 absolute w-full bottom-0">
                <div className="pt-2">
                    <span className="mr-2">
                        <FontAwesomeIcon icon={faLightbulb} size="xs"  />
                        {t('ideas')} {room.ideas?.length ?? '0'}
                    </span>
                    <span>
                        <FontAwesomeIcon icon={faUsers} size="xs" />
                        {t('users')} {room.users?.length ?? '0'}
                    </span>
                </div>
                {userSession && <div className="text-right">
                    {room.access === RoomAccess.DIRECT ? <Button classButton="text-white" onClick={() => goToRoom(room.id)} label={t("view_room")} /> : <Button classButton="text-white" disabled={petitionButtton} onClick={() => !petitionButtton ? accessPetition(room.id, userSession?.user.id) : null} label={petitionButtton ? t('requestAlready') : t('requestAccess')} />}
                </div>}
            </div>
        </div>
    )
};

export default RoomCard;
