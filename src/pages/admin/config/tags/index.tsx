/* eslint-disable @typescript-eslint/no-floating-promises */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, type GridRenderCellParams, type GridRowParams, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { Button, Chip, Link } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { type Tags } from '@prisma/client';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ConfigTags = () => {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const deleteFn = api.tag.delete.useMutation();
  const tags = api.tag.getAll.useQuery();
  const apiRef = useGridApiRef();
  const localeText = LangDataGrid();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tname = t('name');
  const tactions = t('actions');

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'name',
      headerName: tname,
      width: 300,
      renderCell(params: GridRenderCellParams<Tags>) {
        return <Chip label={params.value as string} style={{ backgroundColor: params.row.color }} />;
      }
    },
    {
      field: 'actions',
      headerName: tactions,
      type: 'actions',
      getActions(params: GridRowParams<Tags>) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('edit')}
            onClick={() => {
              router.push(`/admin/config/tags/${params.row.id}/update`);
            }}
          />,
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('delete')}
            onClick={() => {
              if (window.confirm(t('delete'))) {
                deleteFn
                  .mutateAsync(params.row.id)
                  .then(() => router.reload())
                  .catch((err) => console.log(err));
              }
            }}
          />
        ];
      }
    }
  ];
  const rows = tags.data;

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`./tags/create`}>
          <Button className="border border-solid border-blue-500">{t('add_tag')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={rows ?? []}
          loading={tags.isLoading}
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
ConfigTags.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ConfigTags.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigTags.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
