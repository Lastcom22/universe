import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import type { RoomProps } from '../room/ViewRoom';
import { useSession } from 'next-auth/react';
import { useMemo } from 'react';
import { useRouter } from 'next/router';
import { RoomAccess } from '@prisma/client';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import RoomCardChoose from '../ui-component/RoomCard/ChooseRoomCard';
import ContestCardChoose from '../ui-component/ContestCard/ChooseContestCard';
import FreeIdeationCardChoose from '../ui-component/CardFreeIdeation/chooseFreeIdeation';
import { type EdgeConfig } from '@/types/edge_config';

type DateFilter = { gte?: Date; lte?: Date };
type StatusFilterType = {
  startDate?: DateFilter;
  endDate?: DateFilter;
  AND?: {
    startDate?: DateFilter;
    endDate?: DateFilter;
  }[];
};

const ChooseRoomContest = ({ settings, getLanguageId }: { settings: EdgeConfig } & WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('ChooseActivity');

  //settings
  const only_contest = settings.abstract.reception_of_ideas === 'allow_ideas_only_inside_concurso';

  const currentPage = parseInt((router.query.page as string) ?? 0);
  const filter: RoomAccess | undefined = undefined;

  const status = ['active'];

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

  const newDataRooms = rooms.filter(
    (room) => room.access === RoomAccess.DIRECT || (room.users && room.users.some((u) => u.id === (userSession?.user.id ?? '')))
  );
  const nullData = filteredContestData?.length === 0 && newDataRooms.length === 0;

  if (isLoading || isLoadingContest) {
    return <Loader />;
  }
  if (!roomsData || !contestData) {
    return null;
  }

  if (nullData) {
    router.replace('/ideas/create').catch((err) => console.log(err));
    return null;
  }

  console.log(contestData)

  return (
    <div className="w-full max-w-6xl max-sm:w-80 max-sm:max-w-none">
      <h2 className="mb-8">{t('choose')}</h2>
      {filteredContestData && filteredContestData.length === 1 && newDataRooms && newDataRooms.length === 1 && (
        <div className="grid grid-cols-3 gap-x-4 gap-y-12 max-sm:grid-cols-1">
          {filteredContestData.map((contest) => (
            <ContestCardChoose cardChoose={false} key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />
          ))}
          {newDataRooms.map((room) => (
            <RoomCardChoose cardChoose={true} key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />
          ))}
          {!only_contest && <FreeIdeationCardChoose cardChoose={true} />}
        </div>
      )}
      {((filteredContestData && filteredContestData.length !== 1) || (newDataRooms && newDataRooms.length !== 1)) && (
        <div className="mb-10">
          {filteredContestData && filteredContestData.length !== 0 && <h2 className="mb-3">{t('contest')}</h2>}
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 max-sm:grid-cols-1">
            {filteredContestData?.map((contest) => (
              <ContestCardChoose cardChoose={false} key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />
            ))}
          </div>
        </div>
      )}

      {((newDataRooms && newDataRooms.length !== 1) || (filteredContestData && filteredContestData.length !== 1)) && (
        <div className="mb-10">
          {newDataRooms.length !== 0 && <h2 className="mb-3">{t('room')}</h2>}
          <div className="grid grid-cols-2 flex-wrap gap-x-4 gap-y-12 max-sm:grid-cols-1">
            {newDataRooms.map((room) => (
              <RoomCardChoose cardChoose={false} key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />
            ))}
          </div>
        </div>
      )}
      {((filteredContestData && filteredContestData.length !== 1) || (newDataRooms && newDataRooms.length !== 1)) && (
        <div>
          {!only_contest && (
            <>
              <h2 className="mb-3">{t('freeIdeation')}</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 max-sm:grid-cols-1">
                <FreeIdeationCardChoose cardChoose={false} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default withLanguage(ChooseRoomContest);
