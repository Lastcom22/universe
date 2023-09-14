import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import RoomDetail from '@/components/ui-component/RoomDetail';
import RoomSideBar from '@/components/ui-component/RoomSideBar';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import type { Room, User, Contest, RoomToLanguage, ContestToLanguage } from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import type { IdeaView } from '@/components/ui-component/Idea';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';

export type RoomProps = Room & {
  ideas: IdeaView[];
  users: User[];
  contest: (Contest & { contestInfo: ContestToLanguage[] })[];
  roomInfo: RoomToLanguage[];
};

const ViewRoom = ({ toggleToast, getLanguageId }: WithSnackbarProps & WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('ViewRoom');

  const roomId = router.query.id as string;
  const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();
  const { data: roomData, isLoading, refetch } = api.room.get.useQuery({ id: roomId });

  if (isLoading) {
    return <Loader />;
  }
  if (!roomData) {
    toggleToast('error_getting_room');
    return null;
  }

  return (
    <>
      <div className="flex w-full max-w-6xl flex-col">
        <BreadcrumbsIdea id={roomId} name={roomData.roomInfo[0]?.name ?? 'none'} />
        <div className="mb-5 flex flex-row max-sm:flex-col ">
          <RoomDetail room={roomData} getLanguageId={getLanguageId} />
          <RoomSideBar
            room={roomData}
            refetchDataRoom={async () => {
              await refetch();
            }}
            getLanguageId={getLanguageId}
          />
        </div>
        <div className="mt-14">
          <div className="my-6">
            <h2>{t('sidebar.ideas')}</h2>
            {roomData.ideas && <SearchList filteredIdeas={roomData.ideas} lifeCycleGroupData={lifeCycleGroupData} />}
          </div>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withLanguage(ViewRoom));
