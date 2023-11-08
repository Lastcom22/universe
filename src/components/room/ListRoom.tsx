import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import RoomCard from '@/components/ui-component/RoomCard';
import type { RoomProps } from './ViewRoom';
import Pagination from '@/components/ui-component/Pagination';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { RoomAccess } from '@prisma/client';
import { useTranslations } from 'next-intl';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Chip, Collapse } from '@mui/material';

const ListRoom = ({ getLanguageId }: WithLanguageProps) => {
  const router = useRouter();
  const t = useTranslations('RoomList');

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
  const [filter, setFilter] = useState<RoomAccess>();
  const [open, setOpen] = useState(false);

  const { data: invitationsListData } = api.invitationRooms.getALL.useQuery({});

  const filterOptions = [
    { value: RoomAccess.DIRECT, text: t('optonsRoomAccess.direct') },
    { value: RoomAccess.INVITATION, text: t('optonsRoomAccess.invitation') },
    { value: RoomAccess.PETITION, text: t('optonsRoomAccess.petition') }
  ];

  const elementsPerPage = 8;

  const { data: roomsData, isLoading } = api.room.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filter: filter
  });

  const [rooms, totalRooms] = isLoading ? [[], 0] : roomsData ?? [[], 0];
  const [invitationList] = isLoading ? [[], 0] : invitationsListData ?? [[], 0];

  if (isLoading) {
    return <Loader />;
  }
  if (!roomsData) {
    return null;
  }

  const viewing = elementsPerPage * (currentPage + 1);

  return (
    <>
      <div className="ideation-top fixed inset-x-0 z-10 mt-14 w-full bg-neutral-200">
        <div className="w-10/12">
          <div className="mx-auto flex w-64 border-t border-white pt-3 text-center text-sm">
            <div className="flex text-xs hover:cursor-pointer hover:text-secondary" onClick={() => setOpen(!open)}>
              {t('Filter')}
              {open ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}{' '}
            </div>
          </div>
        </div>
        <Collapse in={open} timeout="auto" className="cursor-pointer rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-9px]">
          <div className="flex flex-wrap justify-center p-4 ">
            {filterOptions.map((st) => (
              <div key={st.value} className="mb-2 mr-2">
                {filter?.includes(st.value) ? (
                  <Chip style={{ backgroundColor: '#008489', color: 'white' }} label={st.text} onDelete={() => setFilter(undefined)} />
                ) : (
                  <Chip
                    sx={{
                      '& .MuiChip-label': {
                        display: 'block',
                        whiteSpace: 'normal'
                      },
                      backgroundColor: '#ffffff'
                    }}
                    label={st.text}
                    onClick={() => setFilter(st.value as RoomAccess)}
                  />
                )}
              </div>
            ))}
          </div>
        </Collapse>
      </div>

      <div className="w-full max-w-6xl mt-8">
        <div className="flex w-full justify-end">
          <Link href={'/rooms/create'}>
            <Button label={t('buttonLink')} classButton="text-white my-4 " />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2">
          {rooms.map((room) => {
            const invitationsOfRoom = invitationList?.filter((invitation) => invitation.roomId === room.id);
            return (
              <RoomCard key={`room-${room.id}`} room={room as RoomProps} invitations={invitationsOfRoom} getLanguageId={getLanguageId} />
            );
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
      </div>
    </>
  );
};

export default withLanguage(ListRoom);
