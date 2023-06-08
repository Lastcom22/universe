import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import {
  DataGridPremium,
  GridActionsCellItem,
  useKeepGroupedColumnsHidden,
  type GridColDef,
  type GridValueGetterParams
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Admin from '..';
import type { Idea, Role, User, UserDetails } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { prisma } from '@/server/db';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';

export type FullUser = User & {
  role: Role;
  ideas: Idea[];
  details: UserDetails;
};

const AdminUsers = ({ users }: { users: FullUser[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminUsers');
  const router = useRouter();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef<FullUser>[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'fullName',
      headerName: 'Nombre y apellidos',
      width: 300,
      valueGetter(params: GridValueGetterParams<User>) {
        return `${params.row.name ?? ''}`;
      }
    },
    {
      field: 'ideasCount',
      renderHeader() {
        return <LightbulbIcon />;
      },
      renderCell(params) {
        return params.row.ideas.length;
      }
    },
    {
      field: 'emailVerified',
      headerName: 'Verified',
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
      headerName: 'Rol',
      renderCell(params) {
        return params.row.role?.name;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        return [<GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/users/${params.id}/view`)} />];
      }
    }
  ];

  return (
    <>
      <div className="h-full min-h-fit w-full" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={users ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default AdminUsers;

AdminUsers.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

AdminUsers.messages = ['AdminUsers', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminUsers.messages);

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
      users: users.map((u) => ({
        ...u,
        emailVerified: u.emailVerified?.getTime() ?? null,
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
