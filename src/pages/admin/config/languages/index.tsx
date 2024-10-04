import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, type GridRowParams, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { Button } from '@mui/material';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { type Language } from '@prisma/client';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ConfigLanguages = () => {
  const router = useRouter();
  const activateFn = api.language.activate.useMutation();
  const t = useTranslations('AdminConfig');
  const Language = api.language.getAllFromTable.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const localeText = LangDataGrid();
  const tname = t('name');
  const tactions = t('actions');
  const tactive = t('active');
  const tabbreviation = t('abbreviation');

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'active',
      headerName: tactive,
      type: 'boolean'
    },
    {
      field: 'name',
      headerName: tname,
      width: 300,
      renderCell(params) {
        return <div className={`p-2`}>{params.value ?? ''}</div>;
      }
    },
    { field: 'abbreviation', headerName: tabbreviation },
    {
      field: 'actions',
      headerName: tactions,
      type: 'actions',
      getActions(params: GridRowParams<Language>) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'activate'}
            label={params.row.active ? t('deactivate') : t('activate')}
            onClick={() => {
              activateFn
                .mutateAsync({ active: !params.row.active, id: params.row.id })
                .then(() => router.reload())
                .catch((err) => console.log(err));
            }}
          />
        ];
      }
    }
  ];
  const rows = Language.data;

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`./languages/create`}>
          <Button className="border border-solid border-blue-500">{t('add_language')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={rows ?? []}
          loading={Language.isLoading}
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

export default ConfigLanguages;
ConfigLanguages.messages = ['ConfigLanguages', ...Admin.messages, ...Layout.messages];
ConfigLanguages.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigLanguages.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
