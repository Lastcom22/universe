import Image from 'next/image';
import parse from 'html-react-parser';
import type { RoomProps } from '@/components/room/ViewRoom';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';

const RoomDetail = ({ room, getLanguageId }: { room: RoomProps } & WithLanguageProps) => {
  const language = getLanguageId();
  const roomInfo = useMemo(() => room?.roomInfo.find((x) => x.languageId === language) ?? room?.roomInfo[0], [language, room]);

  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        <h2 className="w-full pt-5 pb-8">{roomInfo?.name}</h2>
        <div className="rounded bg-white shadow-md max-sm:w-full">
          <Image alt={roomInfo?.name ?? ''} src={room?.image || '/assets/images/pollo-lolo.jpg'} width={1980} height={1980} className="max-h-96 w-full rounded-t border" />
          <div className="mb-5 py-4 px-4">{parse(roomInfo?.description ?? '')}</div>
          <div className="mb-5 py-4 px-4">{parse(roomInfo?.publicDescription ?? '')}</div>
        </div>
      </div>
    </>
  );
};

export default RoomDetail;
