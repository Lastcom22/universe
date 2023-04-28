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
import type { Idea, User } from '@prisma/client';
import Link from 'next/link';

const AdminExpertArea = () => {
  const evaluations = {
	data: [],
	isLoading: false
  }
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
    { field: 'title', headerName: 'Titulo', width: 200, filterable: false, pinnable: true },
    { field: 'category', headerName: 'Categoría', filterable: false, pinnable: true },
    { field: 'status', headerName: 'Estado', filterable: false, pinnable: true },
    
  ];
  const rows = evaluations.data;

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={evaluations.isLoading}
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

export default AdminExpertArea;
AdminExpertArea.messages = ['AdminExpertArea', ...Admin.messages, ...Layout.messages];
AdminExpertArea.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminExpertArea.messages);

  return {
    props: {
      messages
    }
  };
}
