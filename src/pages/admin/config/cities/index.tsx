import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import { type Cities } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';

const ConfigCities = () => {
  const cities = api.cities.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'name',
      headerName: 'City',
      width: 300,
      valueGetter(params: GridValueGetterParams<Cities>) {
        return `${params.row.name ?? ''}`;
      }
    },
    { field: 'country', headerName: 'Country', width: 250 },
    { field: 'latitude', headerName: 'Latitude' },
    { field: 'longitude', headerName: 'Longitude' }
  ];
  const rows = cities.data;

  return (
    <>
      <div className="h-full min-h-fit w-full" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={cities.isLoading}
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

export default ConfigCities;
ConfigCities.messages = ['ConfigCities', ...Admin.messages, ...Layout.messages];
ConfigCities.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigCities.messages);

  return {
    props: {
      messages
    }
  };
}
