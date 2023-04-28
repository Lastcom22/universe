import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { DataGridPremium, type GridColDef, useKeepGroupedColumnsHidden } from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import type { IdeaCategory } from '@prisma/client';

const AdminCategories = () => {
  const categories = api.category.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['createdAt']
      },
      pinnedColumns: {
        left: ['__check__', 'id']
      }
    }
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    { field: 'name', headerName: 'Name', width: 200, pinnable: true },
    {
      field: 'color',
      headerName: 'Color',
      width: 200,
      pinnable: true,
      renderCell: (params) => {
        return (
          <div style={{ backgroundColor: params.formattedValue as string }} className={`p-2 font-bold`}>
            {params.formattedValue}
          </div>
        );
      }
    }
  ];
  const rows = categories.data as IdeaCategory[] | undefined;

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={categories.isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default AdminCategories;
AdminCategories.messages = ['AdminCategories', ...Admin.messages, ...Layout.messages];
AdminCategories.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminCategories.messages);

  return {
    props: {
      messages
    }
  };
}
