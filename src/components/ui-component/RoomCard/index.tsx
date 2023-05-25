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
import { useMemo } from 'react';

const RoomCard = ({ room, getLanguageId }: { room: RoomProps } & WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('RoomList');

  const goToRoom = (id: string) => {
    void router.push(`/rooms/${id}/view`);
  };

  const roomAccessTypeText = {
    DIRECT: 'roomAccess.direct',
    INVITATION: 'roomAccess.invitation',
    PETITION: 'roomAccess.petition'
  };

  const language = getLanguageId();

  const roomInfo = useMemo(() => room?.roomInfo.find((x) => x.languageId === language) || room?.roomInfo[0], [language, room]);

  return (
    <div className="relative rounded border bg-white shadow-md">
      <div className="relative h-64 overflow-hidden bg-cover bg-center">
        <Link href={`/rooms/${room.id ?? ' '}/view`}>
          <Image alt={roomInfo?.name ?? ''} src={room.image || '/assets/images/pollo-lolo.jpg'} width={600} height={0} className="w-full" />
          <div className="absolute top-2 rounded">
            <FontAwesomeIcon icon={faComment} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
          </div>
        </Link>
      </div>
      <div className="label-text absolute top-60 right-1 rounded bg-primary p-1 text-white">{t(roomAccessTypeText[room.access])}</div>
      <div className="mb-8 py-8 pl-3">
        <h3 className="mb-5 text-secondary">{roomInfo?.name}</h3>
        <HTMLEllipsis unsafeHTML={roomInfo?.description} maxLine={2} ellipsis="..." basedOn="letters" className="mb-10" />
      </div>
      <div className="absolute bottom-0 grid w-full grid-cols-2 border-t-slate-400 bg-slate-100 py-4 px-4 text-sm">
        <div className="pt-2">
          <span className="mr-2">
            <FontAwesomeIcon icon={faLightbulb} size="xs" />
            {t('ideas')} {room.ideas.length}
          </span>
          <span>
            <FontAwesomeIcon icon={faUsers} size="xs" />
            {t('users')} {room.users.length}
          </span>
        </div>
        <div className="text-right">
          <Button classButton="text-white" onClick={() => goToRoom(room.id)} label={t('view_room')} />
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
