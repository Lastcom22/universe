import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import { type Tags } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { ClassRegistry } from 'superjson/dist/class-registry';
import { Button } from '@mui/material';

const ConfigTags = () => {
  const Tags = api.tag.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'name',
      headerName: 'Name',
      width: 300,
      renderCell(params) {
        return <div style={{backgroundColor: params.row.color}} className={`p-2`}>{params.value ?? ''}</div>;
      }
    }
  ];
  const rows = Tags.data;

  return (
    <>
      <div className='w-full flex justify-end'><Button>Add</Button></div>
      <div className="h-full min-h-fit w-full" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={Tags.isLoading}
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

export default ConfigTags;
ConfigTags.messages = ['ConfigTags', ...Admin.messages, ...Layout.messages];
ConfigTags.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigTags.messages);

  return {
    props: {
      messages
    }
  };
}
