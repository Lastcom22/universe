/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  type GridValueFormatterParams,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbar,
  type GridRowSelectionModel
} from '@mui/x-data-grid-premium';
import { Chip, Button } from '@mui/material';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { type Contest, type RoomToLanguage, type Language, type Idea, type User, type Room, RoomAccess } from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { prisma } from '@/server/db';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import FormDialogDelete from '@/components/ui-component/ModalsMassActions/ModalDelete';
import { convertRowIdsToStrings } from '../ideas';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import {type EdgeConfig } from '@/types/edge_config';

export type roomFull = Room & {
  roomInfo: (RoomToLanguage & {
    language: Language;
  })[];
  users: User[];
  contest: Contest[];
  ideas: Idea[];
}

const AdminRooms = ({ rooms, totalRooms }: { rooms: roomFull[]; totalRooms: number }) => {
  const deleteMutation = api.room.delete.useMutation();
  const apiRef = useGridApiRef();
  const translate = useLocalizeOrDefault();
  const router = useRouter();
  const localeText = LangDataGrid();

  const [idRows, setIdRows] = useState<string[]>([]);


  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const doDelete = (id: string) => {
    deleteMutation.mutateAsync({ id: id }).then(() => router.reload()).catch((err) => console.log(err));
  };

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const t = useTranslations('AdminExpertArea.grid.room');
  const ttitle = t('title');
  const tsAccessPolicy = t('AccessPolicy');
  const tsmembers = t('members');
  const tsideas = t('ideas');
  const tscontest = t('contest');
  const tssecret = t('secret');
  const tsactions = t('actions');


  const columns: GridColDef<roomFull>[] = [
    { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 200, pinnable: true },
    {
      field: 'title',
      headerName: ttitle,
      headerClassName: 'text-blue-500',
      width: 300,
      pinnable: true,
      valueGetter(params) {
        const translated = translate<RoomToLanguage & { language: Language; }>(params.row);
        return translated.name;
      }
    },
    {
      field: 'access',
      width: 150,
      headerName: tsAccessPolicy,
      type: 'singleSelect',
      valueOptions() {
        return [
          { value: RoomAccess.DIRECT, label: t('DIRECT') },
          { value: RoomAccess.INVITATION, label: t('INVITATION') },
          { value: RoomAccess.PETITION, label: t('PETITION') }
        ];
      },
      headerClassName: 'text-blue-500',
      renderCell(params) {
        return <Chip label={t(`${params.value}`)} color={params.value !== 'INVITATION' ? 'primary' : 'default'} />
      },
      valueGetter: (params) => params.row.access
    },
    {
      field: 'users',
      headerName: tsmembers,
      headerClassName: 'text-blue-500',
      type: 'number',
      valueGetter(params: GridValueFormatterParams<User[]>) {
        return params.value.length;
      }
    },
    {
      field: 'ideas',
      headerName: tsideas,
      headerClassName: 'text-blue-500',
      type: 'number',
      valueGetter(params: GridValueFormatterParams<Idea[]>) {
        return params.value.length;
      }
    },

    {
      field: 'contest',
      headerName: tscontest,
      headerClassName: 'text-blue-500',
      type: 'number',
      valueGetter(params: GridValueFormatterParams<Contest[]>) {
        return params.value.length;
      }
    },
    {
      field: 'secret',
      headerName: tssecret,
      headerClassName: 'text-blue-500',
      type: 'boolean',
      renderCell(params) {
        return <Chip label={params.value ? t('yes') : t('not')} color={params.value ? 'primary' : 'default'} />
      },
      valueGetter: (params) => params.row.secret
    },
    {
      field: 'actions',
      type: 'actions',
      headerClassName: 'text-blue-500',
      headerName: tsactions,
      getActions: (params) => {
        return [
          <GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/rooms/${params.id}`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`/rooms/${params.id}/update`)} />,
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('delete')}
            onClick={() => {
              doDelete(params.id as string);
            }}
          />
        ];
      }
    }
  ];

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbar />
        <div>
          <FormDialogDelete idsSelect={idRows} type='ROOM' />
        </div>
      </GridToolbarContainer>
    );
  };

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`/rooms/create`}>
          <Button className="border border-solid border-blue-500 sm:mx-5">{t('createRoom')}</Button>
        </Link>
      </div>
      <div className="min-h-fit w-full bg-white sm:h-[500px] h-[700px]">
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={rooms}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={totalRooms}
          onRowSelectionModelChange={handleGetSelectedIds}
          componentsProps={{
            filterPanel: { sx: { maxWidth: "90vw" } }
          }}
          components={{ Toolbar: CustomToolbar }}
        />
      </div>
    </>
  );
};

export default AdminRooms;
AdminRooms.messages = ['AdminExpertArea', 'modalDeleteMass', 'AdminIdeas', ...Admin.messages, ...Layout.messages];
AdminRooms.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage='rooms' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminRooms.messages);

  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  const disabledRoom = setting.rooms.disabled === 'true';

  if(disabledRoom) {
    return {
        redirect: {
          permanent: false,
          destination: '/404'
        }
      };
}

  const rooms = await prisma.room.findMany({
    where: {
      active: true
    },
    include: {
      roomInfo: {
        include: {
          language: true
        }
      },
      users: true,
      ideas: true,
      contest: true
    }
  });

  const totalRooms = await prisma.room.count({ where: { active: true } });

  return {
    props: {
      messages,
      setting,
      rooms: rooms.map((r) => ({
        ...r,
        createdAt: r.createdAt.getTime(),
        ideas: r.ideas.map((i) => ({
          ...i,
          createdAt: i.createdAt.getTime(),
          updatedAt: i.updatedAt.getTime(),
        })),
        contest: r.contest.map((c) => ({
          ...c,
          startDate: c.startDate.getTime(),
          voteDate: c.voteDate?.getTime() ?? null,
          deliberationDate: c.deliberationDate?.getDate() ?? null,
          endDate: c.endDate.getTime()
        })),
        users: r.users.map((u) => ({
          ...u,
          createdAt: u.createdAt.getTime(),
          updatedAt: u.updatedAt.getTime(),
          emailVerified: u.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: u.passwordUpdatedAt?.getTime() ?? null
        }))
      })),
      totalRooms
    }
  };
}
