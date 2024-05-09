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
import Link from 'next/link';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Collapse } from '@mui/material';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import ChipFilter from '../ui-component/ChipFilter';
import CircularButton from '../ui-component/ButtonCircle/CircularButtonBig';
import { type EdgeConfig } from '@/types/edge_config';

const ListRoom = ({ getLanguageId, checkPermission, settings }: {settings: EdgeConfig} & WithLanguageProps & WithPermissionProps) => {
  const router = useRouter();
  const t = useTranslations('RoomList');

  //settings 
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';

  const isAllowed = checkPermission('create_room');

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
      <div className={`inset-x-0 ${cmsDisabled ? 'z-50' : 'z-10'} w-full sm:ideation-top ${cmsDisabled ? '-mt-10': 'sm:mt-14 sm:bg-neutral-200 max-sm:mt-[-43px]'} sm:fixed`}>
        <div className="w-10/12 p-2">
          <div className={`mx-auto flex w-64 ${cmsDisabled ? '': 'border-t border-white pt-3'} text-center text-sm`}>
            <div className="flex text-xs hover:cursor-pointer hover:text-secondary" onClick={() => setOpen(!open)}>
              {t('Filter')}
              {open ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}{' '}
            </div>
          </div>
        </div>
        <Collapse in={open} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-9px]">
          <div className="flex flex-wrap justify-center p-4 ">
            {filterOptions.map((st) => (
              <div key={st.value} className="mb-2 mr-2">
                <ChipFilter
                  active={filter?.includes(st.value) ?? false}
                  onClick={() => setFilter(st.value as RoomAccess)}
                  label={st.text}
                  onDelete={() => setFilter(undefined)}
                />
              </div>
            ))}
          </div>
        </Collapse>
      </div>
      <div className={`${cmsDisabled ? 'sm:-mt-14': 'mt-8'} w-full max-w-6xl`}>
      <div className="my-9 flex w-full justify-between">
          <div>
            <h2 className='font-medium'>{t('room')}</h2>
          </div>
          <div>
          {isAllowed && (
            <Link href={'/rooms/create'}>
              <CircularButton tooltip={t('create_room')} />
            </Link>
          )}
          </div>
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

export default withLanguage(withPermission(ListRoom));
