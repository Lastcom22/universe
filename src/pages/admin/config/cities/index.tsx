import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, type GridRowParams, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import type { Countries, Cities } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import Link from 'next/link';
import { Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ConfigCities = () => {
  const t = useTranslations('AdminConfig');
  const cities = api.cities.getAll.useQuery();
  const localeText = LangDataGrid();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tcity = t('city');
  const tcountry = t('country');
  const tlatitude = t('latitude');
  const tlongitude = t('longitude');
  const tactions = t('actions');
  const deleteFn = api.cities.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'name',
      headerName: tcity,
      width: 300,
      valueGetter(params: GridValueGetterParams<Cities>) {
        return params.row.name;
      }
    },
    {
      field: 'country',
      headerName: tcountry,
      width: 250,
      valueGetter(params: GridValueGetterParams<Cities & { Countries: Countries }>) {
        return params.row.Countries.name;
      }
    },
    { field: 'latitude', headerName: tlatitude, type: 'number' },
    { field: 'longitude', headerName: tlongitude, type: 'number' },
    {
      field: 'actions',
      headerName: tactions,
      type: 'actions',
      getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('delete')}
            onClick={() => {
              const row = params.row as GridRowParams<Cities>;
              if (window.confirm(t('delete'))) {
                deleteFn
                  .mutateAsync(row.id as string)
                  .then(() => router.reload())
                  .catch((err) => console.log(err));
              }
            }}
          />
        ];
      }
    }
  ];
  const rows = cities.data;

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`./cities/create`}>
          <Button className="border border-solid border-blue-500">{t('add_city')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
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
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigCities.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
