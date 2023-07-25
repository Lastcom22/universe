import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import type { RoomProps } from '@/components/room/ViewRoom';
import Image from 'next/image';
import Link from 'next/link';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Button from '../Button';
import { useRouter } from 'next/router';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';
import { useSession } from "next-auth/react";
import { RoomAccess, type RoomInvitation } from "@prisma/client";


const RoomCardChoose = ({ room, getLanguageId }: { room: RoomProps, invitations?: RoomInvitation[] } & WithLanguageProps) => {
    const router = useRouter();
    const t = useTranslations('RoomList');
    const { data: userSession } = useSession();

    const goToCreateIdea = (id: string) => {
        void router.push({
            pathname: '/ideas/create',
            query: { roomId: id }
        })
    }

    const language = getLanguageId();
    const roomInfo = useMemo(() => room?.roomInfo.find((x) => x.languageId === language) ?? room?.roomInfo[0], [language, room]);

    return (
        <div className="rounded shadow-md bg-white border relative">
            <div className="relative h-64 overflow-hidden bg-cover bg-center">
                <Link href={room.access === RoomAccess.DIRECT ? `/rooms/${room.id ?? ''}/view` : '/rooms'}>
                    <Image alt={roomInfo?.name ?? ''} src={room.image || '/assets/images/pollo-lolo.jpg'} width={600} height={0} className="w-full" />
                    <div className="absolute top-2 rounded">
                        <FontAwesomeIcon icon={faComment as IconProp} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
                    </div>
                </Link>
            </div>
            <div className="py-8 pl-3 mb-8">
                <h3 className="text-secondary mb-5">{roomInfo?.name}</h3>
                <HTMLEllipsis unsafeHTML={roomInfo?.description ?? ''} maxLine={2} ellipsis='...' basedOn='letters' className="mb-10" />
            </div>
            <div className="text-sm grid border-t-slate-400 items-center bg-slate-100 py-4 px-4 absolute w-full bottom-0">
                {userSession && (
                    <div className="flex justify-center">
                        <Button classButton="text-white w-60" onClick={() => goToCreateIdea(room.id)} label={t("CardRoomChoose.CreateIdea")} />
                    </div>
                )}
            </div>
        </div>
    )
};

export default RoomCardChoose;
