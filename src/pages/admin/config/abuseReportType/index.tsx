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


const ConfigAbuseReport = () => {
  const t = useTranslations('AdminConfig.AbuseReportTypes');
  const cities = api.cities.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tId = t('fieldId');
  const tfeildTranslations = t('feildTranslations');
  const tfeildTypeName = t('feildTypeName');
  const tfeildName = t('feildName');
  const tfeildCreated = t('feildCreated');
  const tfeildLastmodification = t('feildLastmodification');
  const tFeildAction = t('feildAction');
  const deleteFn = api.cities.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef[] = [
    { field: 'id', headerName: tId, width: 80 },
    {
      field: 'type',
      headerName: tfeildTranslations,
      width: 120,
      valueGetter(params: GridValueGetterParams<Cities>) {
        return `${params.row.name ?? ''}`;
      }
    },
    { field: 'feildElement', headerName: tfeildTypeName, width: 130 },
    { field: 'latitude', headerName: tfeildName, width: 150 },
    { field: 'longitudeM', headerName: tfeildCreated, width: 200 },
    { field: 'longitude2', headerName: tfeildLastmodification, width: 200 },
    {
      field: 'actions', headerName: tFeildAction, type: 'actions', getActions(params) {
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
        <Link href={`./abuseReportType/create`}>
          <Button className="border border-solid border-blue-500">{t('addReportType')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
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

export default ConfigAbuseReport;
ConfigAbuseReport.messages = ['ConfigCities', ...Admin.messages, ...Layout.messages];
ConfigAbuseReport.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigAbuseReport.messages);

  return {
    props: {
      messages
    }
  };
}
