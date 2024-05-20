import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import { useState, useEffect } from 'react';
import CardUserRoom from '../ui-component/UserCard/CardUserRoom';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { RoomAccess } from '@prisma/client';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useSession } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';
import Pagination from '../ui-component/Pagination';

const ListUsers = ({
  setting,
  toggleToast,
  checkPermission
}: { setting: EdgeConfig } & WithSnackbarProps & WithPermissionProps & WithLanguageProps) => {
  const router = useRouter();
  const { data: userSession } = useSession();
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const userPerPage = setting.listings.users_per_page;
  const elementsPerPage = parseInt(userPerPage);

  const viewing = elementsPerPage * (currentPage + 1);

  const roomId = router.query.id as string;
  const {
    data: roomData,
    isLoading,
    refetch
  } = api.room.getRoomsListUser.useQuery({ id: roomId, take: elementsPerPage, skip: currentPage * elementsPerPage });

  const [users, setUsers] = useState(roomData?.users);

  const isAllowed = checkPermission('create_room');

  useEffect(() => {
    if (!isLoading && roomData) {
      setUsers(roomData.users);
    }
  }, [isLoading, roomData]);

  if (isLoading) {
    return <Loader />;
  }
  if (!roomData) {
    toggleToast('error_getting_room');
    return null;
  }

  const canAccessRoom = () => {
    if (!userSession) {
      return false;
    }
    const userInRoom = roomData?.users?.some((roomUs) => roomUs.id === userSession.user.id);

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

  return (
    <>
      <div className="w-full">
        <BreadcrumbsIdea />
        <div className="my-5 grid grid-cols-4 gap-x-4 gap-y-12 max-sm:grid-cols-1">
          {users?.map((user) => {
            return (
              <CardUserRoom
                settings={setting}
                key={`user-${user.id}`}
                user={user}
                meUser={user.id === userSession?.user.id}
                idRoom={roomId}
                checkPermissionAd={isAllowed}
                refetch={async () => {
                  await refetch();
                }}
              />
            );
          })}
        </div>
        <div className="mt-5 flex justify-end">
          <Pagination
            viewing={viewing > roomData.totalUsersCount ? roomData.totalUsersCount : viewing}
            total={roomData.totalUsersCount}
            elementsPerPage={elementsPerPage}
            currentPage={currentPage}
            isFirst={currentPage === 0}
            isLast={(currentPage + 1) * elementsPerPage >= roomData.totalUsersCount}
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
                const page = tmp * elementsPerPage > roomData.totalUsersCount ? roomData.totalUsersCount / elementsPerPage - 1 : tmp;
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
              const page = Math.ceil(roomData.totalUsersCount / elementsPerPage) - 1;
              router.query.page = page.toString();
              void router.push(router);
              setCurrentPage(page);
            }}
          />
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withPermission(withLanguage(ListUsers)));
