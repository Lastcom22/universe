import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, type GridRowParams, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import { type Cities } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Button } from '@mui/material';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';


const ConfigGroupBags = () => {
  const t = useTranslations('AdminConfig.groupOfBags');
  const cities = api.cities.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const localeText = LangDataGrid();
  const tId = t('fieldId');
  const tfieldTranslations = t('fieldTranslations');
  const tfieldName = t('fieldName');
  const tBags = t('bags')
  const tContest = t('contest');
  const tProblems = t('problems');
  const tOutOfContest = t('outOfContest');
  const tposition = t('position');
  const tfieldAction = t('fieldAction');
  const deleteFn = api.cities.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef[] = [
    { field: 'id', headerName: tId, width: 80 },
    {
      field: 'type',
      headerName: tfieldTranslations,
      width: 120,
      valueGetter(params: GridValueGetterParams<Cities>) {
        return `${params.row.name ?? ''}`;
      }
    },
    { field: 'latitude', headerName: tfieldName, width: 150 },
    { field: 'longitudeM', headerName: tBags, width: 110 },
    { field: 'longitude2', headerName: tContest, width: 190 },
    { field: 'longitude4', headerName: tOutOfContest, width: 160 },
    { field: 'longitude3', headerName: tProblems, width: 160 },
    { field: 'longitude3', headerName: tposition, width: 90 },
    {
      field: 'actions', headerName: tfieldAction, type: 'actions', getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={"delete"}
            label={t('delete')}
            onClick={() => {
              const row = params.row as GridRowParams<Cities>
              deleteFn.mutateAsync((row.id as string))
                .then(() => router.reload()).catch(err => console.log(err))
            }} />
        ]
      },
    }
  ];
  const rows = cities.data;

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`./groupOfBags/create`}>
          <Button className="border border-solid border-blue-500">{t('addGroupBags')}</Button>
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

export default ConfigGroupBags;
ConfigGroupBags.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ConfigGroupBags.getLayout = function getLayout(page: ReactElement) {
  return <Layout namePage='settings' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigGroupBags.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
