import Loader from '@/components/ui-component/Loader';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { type Idea } from '@prisma/client';

const AdminIdeas = () => {
  const ideas = api.ideas.getAll.useQuery();

  if (ideas.isLoading) {
    return <Loader />;
  }

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'title',
      headerName: 'Title',
      width: 300
    },
    { field: 'description', headerName: 'Descripción', width: 250 },
    
  ];
  const rows = ideas.data;

  return (
    <>
      <div className="h-full min-h-fit w-full" style={{ height: 800 }}>
        <DataGrid rows={rows ?? []} columns={columns} pagination checkboxSelection />
      </div>
    </>
  );
};

export default AdminIdeas;
AdminIdeas.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];
AdminIdeas.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
	const messages = await getUserLocaleMessages(context, AdminIdeas.messages);
  
	return {
	  props: {
		messages
	  }
	};
  }
  