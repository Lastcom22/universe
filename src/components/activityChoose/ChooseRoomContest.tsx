import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import type { RoomProps } from '../room/ViewRoom';
import { useSession } from 'next-auth/react';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/router';
import { RoomAccess } from '@prisma/client';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import RoomCardChoose from '../ui-component/RoomCard/ChooseRoomCard';
import ContestCardChoose from '../ui-component/ContestCard/ChooseContestCard';

type DateFilter = { gte?: Date; lte?: Date };
type StatusFilterType = {
  startDate?: DateFilter;
  endDate?: DateFilter;
  AND?: {
    startDate?: DateFilter;
    endDate?: DateFilter;
  }[];
};

const ChooseRoomContest = ({ getLanguageId }: WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('RoomList');

  const [currentPage] = useState(parseInt((router.query.page as string) ?? 0));
  const [filter] = useState<RoomAccess>();

  const [status, setStatus] = useState<string[]>(['active']);

  const elementsPerPage = 8;

  //contest
  const queries = useMemo(() => {
    const now = new Date();
    return {
      active: { AND: [{ startDate: { lte: now } }, { endDate: { gte: now } }] }
    } as { [name: string]: StatusFilterType };
  }, []);

  const queryFilter = status.reduce((acc, st) => ({ OR: [...acc.OR, ...(([queries[st]] ?? []) as StatusFilterType[])] }), {
    OR: [] as StatusFilterType[]
  });

  const { data: contestData, isLoading: isLoadingContest } = api.contest.getAll.useQuery({ filters: queryFilter });
 
  const filteredContestData = contestData?.filter((contest) => contest.visibility === 'PUBLIC');

  const { data: roomsData, isLoading } = api.room.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filter: filter
  });
  const { data: userSession } = useSession();
  const [rooms] = isLoading ? [[], 0] : roomsData ?? [[], 0];

  if (isLoading || isLoadingContest) {
    return <Loader />;
  }
  if (!roomsData || !contestData) {
    return null;
  }

  return (
    <div className="w-full max-w-6xl max-sm:w-80 max-sm:max-w-none">
      <h2 className="mb-6 text-2xl">{t('choose')}</h2>
      <div className="flex flex-col gap-y-8">
        {filteredContestData && filteredContestData.length > 0 && (
            <>
        <h2 className="text-xl">{t('contest')}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 max-sm:grid-cols-1">
            {filteredContestData.map((contest) => <ContestCardChoose key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />)}
        </div>
        </>
)}
        <h2 className="text-xl">{t('room')}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 max-sm:grid-cols-1">
          {rooms.map((room) => {
            const isDirectAccess = room.access === RoomAccess.DIRECT;
            const isUserInRoom = room.users && room.users.some((u) => u.id === (userSession?.user.id ?? ''));

            if (isDirectAccess || isUserInRoom) {
              return <RoomCardChoose key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />;
            }

            return null;
          })}
        </div>
      </div>
    </div>
  );
};

export default withLanguage(ChooseRoomContest);
