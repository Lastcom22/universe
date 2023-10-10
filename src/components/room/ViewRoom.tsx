import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import RoomDetail from '@/components/ui-component/RoomDetail';
import RoomSideBar from '@/components/ui-component/RoomSideBar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import type { Room, User, Contest, RoomToLanguage, ContestToLanguage } from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import type { IdeaView } from '@/components/ui-component/Idea';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import NotAuthorized from '../ui-component/NotAuthorized';

export type RoomProps = Room & {
  ideas: IdeaView[];
  users: User[];
  contest: (Contest & { contestInfo: ContestToLanguage[] })[];
  roomInfo: RoomToLanguage[];
};

const ViewRoom = ({ toggleToast, getLanguageId, checkPermission }: WithSnackbarProps & WithLanguageProps & WithPermissionProps) => {
  const router = useRouter();
  const t = useTranslations('ViewRoom');

  const roomId = router.query.id as string;
  const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();
  const { data: user, isLoading: isLoadingUser } = api.users.me.useQuery();
  const { data: roomData, isLoading, refetch } = api.room.get.useQuery({ id: roomId });

  const isAllowed = checkPermission('view_room');

  const isUserInRoom = roomData?.users.some((x) => x.id === user?.id);

  if (isLoading || isLoadingUser) {
    return <Loader />;
  }
  if (!roomData) {
    toggleToast('error_getting_room');
    return null;
  }
  
  if (!isUserInRoom && !isAllowed) {
    return <NotAuthorized />;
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

export default withSnackbar(withPermission(withLanguage(ViewRoom)));
