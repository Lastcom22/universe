import RoomCard, { type RoomPropsCard } from '../RoomCard';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { api } from '@/utils/api';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { CircularProgress } from '@mui/material';
import Pagination from '@/components/ui-component/Pagination';

const RoomListOfCards = ({ userId, getLanguageId }: { userId: string } & WithLanguageProps) => {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 8;

  const { data, isLoading } = api.room.getRoomsByUser.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    userId
  });

  const [rooms, totalRooms] = isLoading ? [[], 0] : data ?? [[], 0];

  if (isLoading) {
    return <CircularProgress />;
  }

  const viewing = elementsPerPage * (currentPage + 1);

  return (
    <>
      <div className="grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2">
        {rooms.map((room) => {
          return <RoomCard key={`room-${room.id}`} room={room as RoomPropsCard} getLanguageId={getLanguageId} />;
        })}
      </div>
      <div className="mt-5 flex justify-end">
        <Pagination
          viewing={viewing > totalRooms ? totalRooms : viewing}
          total={totalRooms}
          elementsPerPage={elementsPerPage}
          currentPage={currentPage}
          isFirst={currentPage === 0}
          isLast={(currentPage + 1) * elementsPerPage >= totalRooms}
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
              const page = tmp * elementsPerPage > totalRooms ? totalRooms / elementsPerPage - 1 : tmp;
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
            const page = Math.ceil(totalRooms / elementsPerPage) - 1;
            router.query.page = page.toString();
            void router.push(router);
            setCurrentPage(page);
          }}
        />
      </div>
    </>
  );
};

export default withLanguage(RoomListOfCards);
