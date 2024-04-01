import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import {
  DataGridPremium,
  GridActionsCellItem,
  useKeepGroupedColumnsHidden,
  type GridColDef,
  type GridValueGetterParams,
  GridToolbarContainer,
  GridToolbar,
  type GridRowSelectionModel,
  GridToolbarQuickFilter
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Admin from '..';
import type { Idea, Role, User, UserDetails } from '@prisma/client';
import { prisma } from '@/server/db';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import FormDialogUsers from '@/components/ui-component/ModalsMassActions/ModelUsers';
import { convertRowIdsToStrings } from '../ideas';
import { api } from '@/utils/api';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

export type FullUser = User & {
  role: Role;
  ideas: Idea[];
  details: UserDetails;
};

const AdminUsers = ({ users }: { users: FullUser[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminUsers');
  const router = useRouter();
  const localeText = LangDataGrid();
  const { state } = router.query as {state: string | undefined};

  const {data: role} = api.role.getAll.useQuery();

  const filterUser = (state: string, users: FullUser[]) => {
    switch (state) {
      case 'confirmed':
        return users.filter((user) => user.confirmed);
      case 'noConfirmed':
        return users.filter((user) => !user.confirmed);
      case 'anonymous':
        return users.filter((user) => user.anonymous);
      case 'blocked':
        return users.filter((user) => user.isBlocked);
      case 'withSpecialRoles':
        return users.filter((user) => user.role?.name && user.role.name !== 'USER');
      default:
        return users;
    }
  };
  
  const filteredUsers = filterUser(state || '', users);


  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });

  const [idRows, setIdRows] = useState<string[]>([]);

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef<FullUser>[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'fullName',
      headerName: t('username'),
      width: 300,
      valueGetter(params: GridValueGetterParams<User>) {
        return `${params.row.name ?? ''}`;
      }
    },
    {
      field: 'ideas',
      type: 'number',
      renderHeader() {
        return <LightbulbIcon />;
      },
      valueGetter(params) {
        return params.row.ideas.length;
      }
    },
    {
      field: 'emailVerified',
      headerName: t('titleVerified'),
      type: 'boolean',
      headerAlign: 'center',
      align: 'center',
      valueGetter(params) {
        return params.row.emailVerified ? true : false;
      }
    },
    { field: 'email', headerName: 'Email', width: 250 },
    {
      field: 'role',
      headerName: t('role'),
      type: 'singleSelect',
      valueOptions() {
        return role?.map((rol)=> rol.name) ?? []
      },
      valueGetter(params) {
        return params.row.role?.name;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: t('actions'),
      getActions(params) {
        return [<GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/users/${params.id}/view`)} />];
      }
    }
  ];

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  const CustomToolbar = () => {
    return (
      <div className="flex justify-between">
        <GridToolbarContainer>
          <GridToolbar />
          <div>
            <FormDialogUsers idsSelect={idRows} />
          </div>
        </GridToolbarContainer>
        <GridToolbarQuickFilter />
      </div>
    );
  };

  return (
    <>
      <div className="min-h-fit w-full bg-white sm:h-[500px] h-[700px]">
        <DataGridPremium
          apiRef={apiRef}
          rows={filteredUsers ?? []}
          localeText={localeText}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          components={{ Toolbar: CustomToolbar }}
          componentsProps={{
            filterPanel: { sx: { maxWidth: "90vw" } }
          }}
          onRowSelectionModelChange={handleGetSelectedIds}
        />
      </div>
    </>
  );
};

export default AdminUsers;

AdminUsers.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage='users' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

AdminUsers.messages = ['AdminUsers', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminUsers.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const users = await prisma.user.findMany({
    include: {
      role: true,
      ideas: true,
      details: true
    }
  });

  return {
    props: {
      messages,
      setting,
      users: users.map((u) => ({
        ...u,
        emailVerified: u.emailVerified?.getTime() ?? null,
        passwordUpdatedAt: u.passwordUpdatedAt?.getTime() ?? null,
        createdAt: u.createdAt.getTime(),
        updatedAt: u.updatedAt.getTime(),
        ideas: u.ideas.map((i) => ({
          ...i,
          createdAt: i.createdAt.getTime(),
          updatedAt: i.updatedAt.getTime()
        }))
      }))
    }
  };
}
