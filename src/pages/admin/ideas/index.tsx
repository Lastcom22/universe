import Loader from '@/components/ui-component/Loader';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { DataGrid, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid';
import { getLocaleMessages } from '@/utils/messages';
import { type GetStaticPropsContext } from 'next';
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

AdminIdeas.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

AdminIdeas.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, AdminIdeas.messages);
  return {
    props: {
      messages
    }
  };
}
