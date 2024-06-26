import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComment } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Image from 'next/image';
import Link from 'next/link';
import Button from '../Button';
import { useRouter } from 'next/router';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';
import { useSession } from "next-auth/react";
import { type RoomToLanguage, type RoomInvitation } from "@prisma/client";

export type RoomPropsCardChoose = {
    id: string;
    roomInfo: RoomToLanguage[];
    image?: string | null;
}


const RoomCardChoose = ({ room, getLanguageId, cardChoose }: { cardChoose: boolean; room: RoomPropsCardChoose, invitations?: RoomInvitation[] } & WithLanguageProps) => {
    const router = useRouter();
    const t = useTranslations('ChooseActivity');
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
            <div className={cardChoose ? "h-38" : "relative h-48 overflow-hidden bg-cover bg-center"}>
                <Link href={`/rooms/${room.id ?? ''}/view`}>
                    <Image alt={roomInfo?.name ?? ''} src={room.image || '/assets/images/room.png'} width={600} height={0} className="w-full" />
                    <div className="absolute top-2 rounded">
                        <FontAwesomeIcon icon={faComment as IconProp} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
                    </div>
                </Link>
            </div>
            <div className={cardChoose ? "pt-8 pl-3" : "py-8 pl-3 mb-14"}>
                <h3 className={`${cardChoose ? "mb-0" : "mb-5"} text-sm text-gray-700`}>{roomInfo?.name}</h3>
            </div>
            <div className="text-sm grid border-t-slate-400 items-center bg-slate-100 py-4 px-4 absolute w-full bottom-0">
                {userSession && (
                    <div className="flex justify-center">
                        <Button classButton="text-white w-60" onClick={() => goToCreateIdea(room.id)} label={t("CardChoose.CreateIdea")} />
                    </div>
                )}
            </div>
        </div>
    )
};

export default RoomCardChoose;
