import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  type GridValueFormatterParams,
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { IdeaCategory, LifeCycle, User } from '@prisma/client';
import { IdeaState } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';


const AdminIdeas = () => {
  const ideas = api.ideas.getAll.useQuery();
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
    {
      field: 'title',
      headerName: 'Title'
    },
    { field: 'description', headerName: 'Descripción', filterable: false },
    {
      field: 'state',
      headerName: 'Estatus',
      type: 'singleSelect',
      valueOptions() {
        return [
          { value: IdeaState.DRAFT, label: 'Draft' },
          { value: IdeaState.PUBLISHED, label: 'Published' },
          { value: IdeaState.DELETED, label: 'Deleted' }
        ];
      }
    },
    {
      field: 'createdBy',
      headerName: 'Creada por',
      valueFormatter(params: GridValueFormatterParams<User>) {
        return params.value.name;
      }
    },
    {
      field: 'category',
      headerName: 'Categoría',
      valueFormatter(params: GridValueFormatterParams<IdeaCategory>) {
        return params.value.name;
      }
    },
    {
      field: 'status',
      headerName: 'Estado',
      valueFormatter(params: GridValueFormatterParams<LifeCycle>) {
        return params.value.name;
      }
    },
    { field: 'createdAt', headerName: 'Fecha de creación', type: 'Date' }
  ];
  let rows, total
  if (ideas.data) {
    [rows, total] = ideas.data;
  }

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={ideas.isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          rowCount={total}
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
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
