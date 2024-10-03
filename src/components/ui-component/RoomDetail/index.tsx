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
        <h3 className="w-full pb-8 pt-5">{roomInfo?.name}</h3>
        <div className="rounded bg-white shadow-md max-sm:w-full">
          <Image
            alt={roomInfo?.name ?? ''}
            src={room?.image || '/assets/images/room-r1280x448.png'}
            width={1980}
            height={1980}
            className="max-h-96 w-full rounded-t border"
          />
          <p className="quill-content mb-5 px-6 py-9">{parse(roomInfo?.description ?? '')}</p>
        </div>
      </div>
    </>
  );
};

export default RoomDetail;
