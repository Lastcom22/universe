import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import RoomDetail from '@/components/ui-component/RoomDetail';
import RoomSideBar from '@/components/ui-component/RoomSideBar';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import {
  type Room,
  type User,
  type Contest,
  type RoomToLanguage,
  type ContestToLanguage,
  RoomAccess,
  type UserDetails
} from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import type { IdeaView } from '@/components/ui-component/Idea';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useSession } from 'next-auth/react';
import Advice from '../ui-component/Advice';
import { useMemo, useState } from 'react';
import FlashMessage from '@/utils/flash-messages/messages';
import { type EdgeConfig } from '@/types/edge_config';
import Pagination from '../ui-component/Pagination';

export type RoomProps = Room & {
  ideas: IdeaView[];
  _count?: {
    ideas: number | null;
    users: number | null;
  };
  users: (User & { details?: UserDetails | null })[];
  contest: (Contest & { contestInfo: ContestToLanguage[] })[];
  roomInfo: RoomToLanguage[];
};

const ViewRoom = ({
  settings,
  toggleToast,
  getLanguageId,
  checkPermission
}: { settings: EdgeConfig } & WithSnackbarProps & WithLanguageProps & WithPermissionProps) => {
  const router = useRouter();
  const t = useTranslations('ViewRoom');
  const { data: userSession } = useSession();

  const ideasPerPage = 10;

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const { success } = router.query;

  const roomId = router.query.id as string;
  const {
    data: roomData,
    isLoading,
    refetch
  } = api.room.get.useQuery({ id: roomId, take: ideasPerPage, skip: currentPage * ideasPerPage });
  const [openFlash, setOpenFlash] = useState(false);

  useMemo(() => {
    if (success) {
      setOpenFlash(true);
    }
  }, [success]);

  const isAllowed = checkPermission('create_room');

  if (isLoading) {
    return <Loader />;
  }
  if (!roomData) {
    toggleToast('error_getting_room');
    return <NotAuthorized />;
  }

  const canAccessRoom = () => {
    if (!userSession) {
      return false;
    }
    const userInRoom = roomData?.users.some((roomUs) => roomUs.id === userSession.user.id);

    if (roomData.access === RoomAccess.DIRECT || isAllowed || userInRoom) {
      return true;
    }

    if (roomData.access === RoomAccess.PETITION) {
      return userInRoom;
    }

    return false;
  };

  if (!canAccessRoom()) {
    return <NotAuthorized />;
  }

  const viewing = ideasPerPage * (currentPage + 1);
  const totalIdeas = roomData._count.ideas;

  return (
    <>
      <div className="flex w-full max-w-6xl flex-col">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open severity="success" message={t('successJoin')} />}
        <BreadcrumbsIdea id={roomId} name={roomData.roomInfo[0]?.name ?? 'none'} />
        <div className="mb-5 flex flex-row max-sm:flex-col ">
          <RoomDetail room={roomData} getLanguageId={getLanguageId} />
          <RoomSideBar
            setting={settings}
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
            {roomData.ideas.length > 0 ? (
              <>
                <SearchList filteredIdeas={roomData.ideas} settings={settings} />
                <div className="my-10">
                  <Pagination
                    viewing={viewing > totalIdeas ? totalIdeas : viewing}
                    total={totalIdeas}
                    elementsPerPage={ideasPerPage}
                    currentPage={currentPage}
                    isFirst={currentPage === 0}
                    isLast={(currentPage + 1) * ideasPerPage >= totalIdeas}
                    goToPage={(pageNum: number) => () => {
                      router.query.page = pageNum.toString();
                      void router.push(router);
                      setCurrentPage(pageNum);
                    }}
                    prevPage={() =>
                      setCurrentPage((prev) => {
                        const tmp = prev - 1;
                        const page = tmp < 0 ? 0 : tmp;
                        router.query.page = page.toString();
                        void router.push(router);
                        return page;
                      })
                    }
                    nextPage={() =>
                      setCurrentPage((prev) => {
                        const tmp = prev + 1;
                        const page = tmp * ideasPerPage > totalIdeas ? totalIdeas / ideasPerPage - 1 : tmp;
                        router.query.page = page.toString();
                        void router.push(router);
                        return page;
                      })
                    }
                    firstPage={() => {
                      router.query.page = '0';
                      void router.push(router);
                      setCurrentPage(0);
                    }}
                    lastPage={() => {
                      const page = Math.ceil(totalIdeas / ideasPerPage) - 1;
                      router.query.page = page.toString();
                      void router.push(router);
                      setCurrentPage(page);
                    }}
                  />
                </div>
              </>
            ) : (
              <Advice
                parentClassName="flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5"
                className="flex-1"
                advice={t('lastest-ideas')}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withPermission(withLanguage(ViewRoom)));
