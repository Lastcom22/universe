import type { RoomProps } from '../room/ViewRoom';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import RoomCardChoose, { type RoomPropsCardChoose } from '../ui-component/RoomCard/ChooseRoomCard';
import ContestCardChoose, { type contestCardChoose } from '../ui-component/ContestCard/ChooseContestCard';
import FreeIdeationCardChoose from '../ui-component/CardFreeIdeation/chooseFreeIdeation';
import { type EdgeConfig } from '@/types/edge_config';

const ChooseRoomContest = ({
  settings,
  contests,
  rooms,
  getLanguageId
}: { settings: EdgeConfig; contests: contestCardChoose[]; rooms: RoomPropsCardChoose[] } & WithLanguageProps) => {
  const t = useTranslations('ChooseActivity');
  //settings
  const only_contest = settings.abstract.reception_of_ideas === 'allow_ideas_only_inside_concurso';

  return (
    <div className="w-full max-w-6xl max-sm:w-80 max-sm:max-w-none">
      <h2 className="mb-8">{t('choose')}</h2>
      {contests && contests.length === 1 && rooms && rooms.length === 1 && (
        <div className="grid grid-cols-3 gap-x-4 gap-y-12 max-sm:grid-cols-1">
          {contests.map((contest) => (
            <ContestCardChoose cardChoose={false} key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />
          ))}
          {!only_contest && rooms.map((room) => (
            <RoomCardChoose cardChoose={true} key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />
          ))}
          {!only_contest && <FreeIdeationCardChoose cardChoose={true} />}
        </div>
      )}
      {((contests && contests.length !== 1) || (rooms && rooms.length !== 1)) && (
        <div className="mb-10">
          {contests && contests.length !== 0 && <h2 className="mb-3">{t('contest')}</h2>}
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 max-sm:grid-cols-1">
            {contests?.map((contest) => (
              <ContestCardChoose cardChoose={false} key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />
            ))}
          </div>
        </div>
      )}

      {((!only_contest && rooms && rooms.length !== 1) || (contests && contests.length !== 1)) && (
        <div className="mb-10">
          {rooms.length !== 0 && <h2 className="mb-3">{t('room')}</h2>}
          <div className="grid grid-cols-2 flex-wrap gap-x-4 gap-y-12 max-sm:grid-cols-1">
            {rooms.map((room) => (
              <RoomCardChoose cardChoose={false} key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />
            ))}
          </div>
        </div>
      )}
      {((contests && contests.length !== 1) || (rooms && rooms.length !== 1)) && (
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
