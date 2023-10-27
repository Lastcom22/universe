/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  type GridValueFormatterParams,
  GridActionsCellItem
} from '@mui/x-data-grid-premium';
import Chip from '@mui/material/Chip';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { RoomToLanguage, Language, User, RoomInvitation } from '@prisma/client';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import {type roomFull } from '@/pages/admin/rooms';

type props = RoomInvitation & {room: roomFull; user: User} 


const AdminRooms = ({ roomInvitation, totalRoomsInvitation, sendNotifications }: { roomInvitation: props[]; totalRoomsInvitation: number } & WithNotificationProps) => {
  const updateRoom = api.room.addUserToRoom.useMutation();
  const manageInvitation = api.invitationRooms.manage.useMutation();
  const apiRef = useGridApiRef();
  const translate = useLocalizeOrDefault();
  const router = useRouter();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const deleteInvitation = (invitation: string, MangeDelete?: boolean) => {
    manageInvitation.mutateAsync({
        invitationId: invitation,
        MangeDelete: MangeDelete
    })
    .then(()=> {
        sendNotifications()
        router.reload()
    }).catch((err) => console.log(err))
}
  const acceptInvitation = (idIRoom: string, useId: string, idInvitation: string) => {
    updateRoom.mutateAsync({
        id: idIRoom,
        user: useId
    })
    .then(() => {
        deleteInvitation(idInvitation)
        sendNotifications()
    })
    .catch((err) => console.log(err))
}

  const t = useTranslations('AdminExpertArea.grid.room');
  const ttitle = t('room');
  const tsuserSolict = t('userSolict');
  const tsmanaged = t('managed');
  const tscreatedAt = t('contest');
  const tsactions = t('actions');
  

  const columns: GridColDef<props>[] = [
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 200, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      filterable: false,
      pinnable: true,
      renderCell(params) {
        const translated = translate<RoomToLanguage & {language: Language;}>(params.row.room);
        return translated.name;
      }
    },
    {
      field: 'user',
      headerName: tsuserSolict,
      width: 200,
      headerClassName: 'text-blue-500',
      valueFormatter(params: GridValueFormatterParams<User>) {
        return params.value.name;
      }
    },
    {
      field: 'managed',
      headerName: tsmanaged,
      width: 200,
      headerClassName: 'text-blue-500',
      renderCell(params) {
        return <Chip label={params.value ? t('yes'): t('not')} color={params.value ? 'primary' : 'default'}/> 
      }
    },
    
    {
      field: 'createdAt',
      headerName: tscreatedAt,
      headerClassName: 'text-blue-500',
      type: 'Date',
      valueGetter(params) {
        return new Date(params.value as unknown as number);
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerClassName: 'text-blue-500',
      headerName: tsactions,
      getActions: (params) => {
        if (params.row.managed) {
            return [];
          }
          console.log(params.row.roomId)
        return [
          <GridActionsCellItem showInMenu key={'deny'} label={t('deny')} onClick={()=> deleteInvitation(params.id as string, true)} />,
          <GridActionsCellItem
            showInMenu
            key={'acept'}
            label={t('accept')}
            onClick={() => {
              acceptInvitation(params.row.roomId as string, params.row.userId, params.id as string);
            }}
          />
        ];
      }
    }
  ];

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white " style={{ height: 700 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={roomInvitation}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={totalRoomsInvitation}
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default withNotification(AdminRooms);