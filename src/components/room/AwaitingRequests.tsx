import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import Pagination from '@/components/ui-component/Pagination';
import { useState } from 'react';
import { useRouter } from 'next/router';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import InvitationRoomCard from '../ui-component/InvitationRoomCard';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import { useTranslations } from 'next-intl';
import NotAuthorized from '../ui-component/NotAuthorized';
import { type EdgeConfig } from '@/types/edge_config';
import Advice from '../ui-component/Advice';

const InvitationRoomList = ({
  setting,
  getLanguageId,
  checkPermission
}: { setting: EdgeConfig } & WithLanguageProps & WithPermissionProps) => {
  const router = useRouter();
  const t = useTranslations('ListRoomInvitation');
  const isAllowed = checkPermission('create_room');

  const languageId = getLanguageId();

  const roomId = router.query.id as string;

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 8;

  const {
    data: invitationsRoomsData,
    isLoading,
    refetch
  } = api.invitationRooms.getRoom.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    roomId: roomId
  });

  const { data: roomInfo, isLoading: isLoadingRoom } = api.room.get.useQuery({ id: roomId });

  if (!isAllowed) {
    return <NotAuthorized />;
  }

  const [invitationsRooms, totalInvitationsRooms] = isLoading ? [[], 0] : invitationsRoomsData ?? [[], 0];

  if (isLoading || isLoadingRoom) {
    return <Loader />;
  }
  if (!invitationsRoomsData) {
    return null;
  }

  const viewing = elementsPerPage * (currentPage + 1);
  const roomInfoLang = roomInfo?.roomInfo.find((x) => x.languageId === languageId) || roomInfo?.roomInfo[0];

  return (
    <div className="w-full max-w-6xl">
      <BreadcrumbsIdea />
      <h2 className="mb-5">{`${t('roomRequests')} ${roomInfoLang?.name ?? ''}`}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {invitationsRooms.length > 0 ? (
          invitationsRooms.map((invitation) => {
            return (
              <InvitationRoomCard
                settings={setting}
                key={`invitation-${invitation.id}`}
                invitation={invitation}
                refetch={async () => {
                  await refetch();
                }}
              />
            );
          })
        ) : (
          <Advice
            parentClassName="flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5 my-5"
            className="flex-1"
            advice={t('noUsers')}
          />
        )}
      </div>
      <div className="mt-5 flex justify-end">
        <Pagination
          viewing={viewing > totalInvitationsRooms ? totalInvitationsRooms : viewing}
          total={totalInvitationsRooms}
          elementsPerPage={elementsPerPage}
          currentPage={currentPage}
          isFirst={currentPage === 0}
          isLast={(currentPage + 1) * elementsPerPage >= totalInvitationsRooms}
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
              const page = tmp * elementsPerPage > totalInvitationsRooms ? totalInvitationsRooms / elementsPerPage - 1 : tmp;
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
            const page = Math.ceil(totalInvitationsRooms / elementsPerPage) - 1;
            router.query.page = page.toString();
            void router.push(router);
            setCurrentPage(page);
          }}
        />
      </div>
    </div>
  );
};

export default withLanguage(withPermission(InvitationRoomList));
