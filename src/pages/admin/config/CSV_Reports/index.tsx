import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, type GridRowParams, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import { type Cities } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';


const ConfigSacks = () => {
  const t = useTranslations('AdminConfig.CSV');
  const cities = api.cities.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const localeText = LangDataGrid();
  const tfieldName = t('name');
  const tDescription = t('description')
  const NewMechanism = t('NewMechanism');
  const tfieldAction = t('fieldAction');
  const deleteFn = api.cities.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef[] = [
    { field: 'latitude', headerName: tfieldName, width: 250 },
    { field: 'longitudeM', headerName: tDescription, width: 370 },
    { field: 'longitude2', headerName: NewMechanism, width: 290 },
    {
      field: 'actions', headerName: tfieldAction, type: 'actions', getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={"download"}
            label={t('download')}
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

export default ConfigSacks;
ConfigSacks.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ConfigSacks.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigSacks.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
