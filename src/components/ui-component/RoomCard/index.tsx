/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faUsers, faComment, faComments } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Image from 'next/image';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import Link from 'next/link';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Button from '../Button';
import { useRouter } from 'next/router';
import { type WithLanguageProps } from '@/hof/withLanguage';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { type Room, RoomAccess, type RoomInvitation, type RoomToLanguage } from '@prisma/client';
import { api } from '@/utils/api';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';

type User = {
  id: string;
}
type Contest = {
  id: string
}

export type RoomPropsCard = Room & {
  ideas?: {
    id: string;
  }[];
  _count?: {
     ideas: number | null
  };
  users: User[];
  contest: Contest[];
  roomInfo: RoomToLanguage[];
  roomInvitations?: RoomInvitation[];
};


const RoomCard = ({
  room,
  getLanguageId,
  checkPermission,
  sendNotifications
}: { room: RoomPropsCard; } & WithSnackbarProps &
  WithLanguageProps &
  WithPermissionProps &
  WithNotificationProps) => {
  const router = useRouter();
  const t = useTranslations('RoomList');
  const { data: userSession } = useSession();

  const roomPublicJoin = api.invitationRooms.roomPublicJoin.useMutation();

  const [petitionButtton, setPetitionButton] = useState(room.roomInvitations?.find((inv) => inv.userId === userSession?.user.id) !== undefined);

  const userInRoom = room.users.some((roomUs) => roomUs.id === userSession?.user.id);
  const roomPublic = room.access === RoomAccess.DIRECT;
  const [btnIsLoading, setBtnIsLoading] = useState(false);

  const goToRoom = (id: string) => {
    if (!userInRoom && roomPublic) {
      setBtnIsLoading(true);
      roomPublicJoin
        .mutateAsync({
          idRoom: room.id
        })
        .then(() => router.push(`/rooms/${id}/view?success=true`))
        .catch((err) => console.log(err));
    } else {
      router.push(`/rooms/${id}/view`).catch((err) => console.log(err));
    }
    setBtnIsLoading(false);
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
    await petition
      .mutateAsync({
        roomId: roomId,
        userId: userId,
        type: RoomAccess.PETITION
      })
      .then(() => {
        setPetitionButton(true);
        sendNotifications();
      })
      .catch((err) => console.log(err));
  };

  const canAccessRoom = () => {
    if (!userSession) {
      return false;
    }
    const userInRoom = room.users.some((roomUs) => roomUs.id === userSession.user.id);

    if (room.access === RoomAccess.DIRECT || isAllowed || userInRoom) {
      return true;
    }

    if (room.access === RoomAccess.PETITION) {
      return userInRoom;
    }

    return false;
  };

  const renderAccessButton = () => {
    if (canAccessRoom()) {
      return (
        <Button
          classButton="text-white"
          disabled={btnIsLoading}
          onClick={() => goToRoom(room.id)}
          label={!userInRoom && roomPublic ? t('join_room') : t('view_room')}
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
    <div className="relative rounded border bg-white shadow-md">
      <div className="relative overflow-hidden bg-cover bg-center sm:h-48">
        <Link href={userInRoom ? `/rooms/${room.id ?? ''}/view` : '/rooms'}>
          <Image alt={roomInfo?.name ?? ''} src={room.image || '/assets/images/room.png'} width={600} height={0} className="w-full" />
          <div className="absolute top-2 rounded">
            <FontAwesomeIcon icon={faComment as IconProp} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
          </div>
          <div className="label-text-xs absolute bottom-0 right-1 rounded bg-primary p-1 text-center text-white">
            {t(roomAccessTypeText[room.access])}
          </div>
        </Link>
      </div>
      <div className="w-full p-4">
        <HTMLEllipsis unsafeHTML={roomInfo?.name} maxLine={1} ellipsis="..." basedOn="letters" className="text-lg text-secondary" />
        <HTMLEllipsis unsafeHTML={roomInfo?.description ?? ''} maxLine={2} ellipsis="..." basedOn="letters" className="mb-20 mt-3" />
      </div>
      <div className="absolute bottom-0 grid w-full grid-cols-2 border-t-black bg-neutral-100 px-2 py-4 text-sm">
        <div className="pt-2">
          <span className="mr-2 max-sm:block">
            <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" />
            {t('ideas')} {room._count?.ideas ?? '0'}
          </span>
          <span className="mr-2 max-sm:block">
            <FontAwesomeIcon icon={faUsers as IconProp} size="xs" />
            {t('users')} {room.users?.length ?? '0'}
          </span>
          {room.contest?.length > 0 && (
            <span className="max-sm:block">
              <FontAwesomeIcon icon={faComments as IconProp} size="xs" />
              {t('contest')} {room.contest?.length ?? '0'}
            </span>
          )}
        </div>
        {userSession && <div className="text-right">{renderAccessButton()}</div>}
      </div>
    </div>
  );
};

export default withSnackbar(withPermission(withNotification(RoomCard)));
