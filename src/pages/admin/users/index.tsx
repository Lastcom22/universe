import Loader from '@/components/ui-component/Loader';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { DataGrid, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { type User } from '@prisma/client';

const AdminUsers = () => {
  const users = api.users.getAll.useQuery();
  if (users.isLoading) {
    return <Loader />;
  }
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'fullName',
      headerName: 'Nombre y apellidos',
      width: 300,
      valueGetter(params: GridValueGetterParams<User>) {
        return `${params.row.name ?? ''}`;
      }
    },
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'role', headerName: 'Rol' }
  ];
  const rows = users.data;

  return (
    <>
      <div className="h-full min-h-fit w-full" style={{ height: 800 }}>
        <DataGrid rows={rows ?? []} columns={columns} pagination checkboxSelection />
      </div>
    </>
  );
};

export default AdminUsers;

AdminUsers.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

AdminUsers.messages = ['AdminUsers', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
	const messages = await getUserLocaleMessages(context, AdminUsers.messages);
  
	return {
	  props: {
		messages
	  }
	};
  }
  