/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faUsers, faComment } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import type { RoomProps } from '@/components/room/ViewRoom';
import Image from 'next/image';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import Link from 'next/link';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Button from '../Button';
import { useRouter } from 'next/router';
import { type WithLanguageProps } from '@/hof/withLanguage';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useMemo, useState } from 'react';
import { useSession } from "next-auth/react";
import { RoomAccess, type RoomInvitation } from "@prisma/client";
import { api } from "@/utils/api";
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';

const RoomCard = ({ room, invitations, getLanguageId, checkPermission, sendNotifications }: { room: RoomProps, invitations?: RoomInvitation[] } & WithSnackbarProps & WithLanguageProps & WithPermissionProps & WithNotificationProps) => {
    const router = useRouter();
    const t = useTranslations('RoomList');
    const { data: userSession } = useSession();

    const [petitionButtton, setPetitionButton] = useState(invitations?.find((inv) => inv.userId === userSession?.user.id) !== undefined)

    const goToRoom = (id: string) => {
        router.push(`/rooms/${id}/view`).catch((err) => console.log(err));
    };

    const roomAccessTypeText = {
        DIRECT: 'roomAccess.direct',
        INVITATION: 'roomAccess.invitation',
        PETITION: 'roomAccess.petition'
    };

    const isAllowed = checkPermission('create_room');

    const petition = api.invitationRooms.create.useMutation();

    const language = getLanguageId();
    const roomInfo = useMemo(() => room?.roomInfo.find((x) => x.languageId === language) ?? room?.roomInfo[0], [language, room]);

    const accessPetition = async (roomId: string, userId: string) => {
        await petition.mutateAsync({
            roomId: roomId,
            userId: userId,
            type: RoomAccess.PETITION
        })
            .then(() => {
                setPetitionButton(true)
                sendNotifications()
            })
            .catch((err) => console.log(err))
    }

    const canAccessRoom = () => {
        if (!userSession) {
          return false;
        }
        const userInRoom = room.users.some((roomUs)=> roomUs.id === userSession.user.id);
      
        if (room.access === RoomAccess.DIRECT || isAllowed || userInRoom) {
            return true;
        }
      
        if (room.access === RoomAccess.PETITION) {
          return userInRoom;
        }
      
        return false;
      };

      console.log(petitionButtton)
      
      const renderAccessButton = () => {
        if (canAccessRoom()) {
          return (
            <Button
              classButton="text-white"
              onClick={() => goToRoom(room.id)}
              label={t("view_room")}
            />
          );
        } else if (room.access === RoomAccess.PETITION) {
          return (
            <Button
              classButton="text-white"
              disabled={petitionButtton}
              onClick={() => void accessPetition(room.id, userSession!.user.id)}
              label={petitionButtton ? t('requestAlready') : t('requestAccess')}
            />
          );
        } else {
          return <Button classButton="text-white" disabled={true} label={t('onlyInvited')} />;
        }
      };

    return (
        <div className="rounded shadow-md bg-white border relative">
            <div className="relative sm:h-48 overflow-hidden bg-cover bg-center">
                <Link href={room.access === RoomAccess.DIRECT ? `/rooms/${room.id ?? ''}/view` : '/rooms'}>
                    <Image alt={roomInfo?.name ?? ''} src={room.image || '/assets/images/room.png'} width={600} height={0} className="w-full" />
                    <div className="absolute top-2 rounded">
                        <FontAwesomeIcon icon={faComment as IconProp} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
                    </div>
                </Link>
            </div>
            <div className="bg-primary label-text-xs absolute text-white sm:top-44 top-28 p-1 rounded right-1">
                {t(roomAccessTypeText[room.access])}
            </div>
            <div className="p-4 w-full">
                <h3 className="text-secondary mb-5">{roomInfo?.name}</h3>
                <HTMLEllipsis unsafeHTML={roomInfo?.description ?? ''} maxLine={2} ellipsis='...' basedOn='letters' className="mb-10" />
            </div>
            <div className="text-sm grid border-t-black grid-cols-2 bg-neutral-100 py-4 px-3 w-full bottom-0">
                <div className="pt-2">
                    <span className="mr-2">
                        <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" />
                        {t('ideas')} {room.ideas?.length ?? '0'}
                    </span>
                    <span>
                        <FontAwesomeIcon icon={faUsers as IconProp} size="xs" />
                        {t('users')} {room.users?.length ?? '0'}
                    </span>
                </div>
              {userSession && <div className="text-right">{renderAccessButton()}</div>}
            </div>
        </div>
    )
};

export default withSnackbar(withPermission(withNotification(RoomCard)));