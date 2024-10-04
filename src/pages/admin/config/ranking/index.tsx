import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '../..';
import { GridActionsCellItem, type GridRowParams, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import type { Ranking, User } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import Link from 'next/link';
import { Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

const ConfigRanking = () => {
  const t = useTranslations('AdminConfig.ranking');
  const ranking = api.ranking.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const localeText = LangDataGrid();
  const tname = t('name');
  const tid = t('id');
  const tposition = t('position');
  const tactions = t('actions');

  const deleteFn = api.ranking.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef[] = [
    { field: 'id', headerName: tid, width: 280 },
    {
      field: 'name',
      headerName: tname,
      width: 220,
      valueGetter(params: GridValueGetterParams<Ranking & { user: User }>) {
        return params.row.user.name;
      }
    },
    { field: 'position', headerName: tposition, width: 150, type: 'number' },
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
              const row = params.row as GridRowParams<Ranking>;
              deleteFn
                .mutateAsync(row.id as string)
                .then(() => router.reload())
                .catch((err) => console.log(err));
            }}
          />
        ];
      }
    }
  ];
  const rows = ranking.data;

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`./ranking/create`}>
          <Button className="border border-solid border-blue-500">{t('add_user')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={rows ?? []}
          loading={ranking.isLoading}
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

export default ConfigRanking;
ConfigRanking.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ConfigRanking.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigRanking.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
