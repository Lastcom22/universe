import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import type{ AbuseReportType, AbuseReportTypeToLanguage, Language } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Button, Chip } from '@mui/material';

const ConfigAbuseReport = () => {
  const t = useTranslations('AdminConfig.AbuseReportTypes');
  const { data: abuseReportType, isLoading } = api.abuseReportType.getAll.useQuery();

  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tId = t('fieldId');
  const tfieldTranslations = t('fieldTranslations');
  const tfieldTypeName = t('fieldTypeName');
  const tfieldName = t('fieldName');
  const tfieldCreated = t('fieldCreated');
  const tfieldLastmodification = t('fieldLastmodification');
  const tfieldAction = t('fieldAction');
  const deleteFn = api.cities.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef<AbuseReportType & { abuseReportTypeInfo: (AbuseReportTypeToLanguage & { language: Language})[] }>[] = [
    { field: 'id', headerName: tId, width: 80 },
    {
      field: 'trasnlations',
      headerName: tfieldTranslations,
      width: 120,
      renderCell(params) {
        return params?.row.abuseReportTypeInfo.map((l, i) => <Chip className="bg-blue-500 text-white" key={i} label={l.language.name} />);
      }
    },
    { field: 'fieldElement', headerName: tfieldTypeName, width: 130 },
    { field: 'latitude', headerName: tfieldName, width: 150 },
    { field: 'longitudeM', headerName: tfieldCreated, width: 200 },
    { field: 'longitude2', headerName: tfieldLastmodification, width: 200 },
    {
      field: 'actions',
      headerName: tfieldAction,
      type: 'actions',
      getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('delete')}
            onClick={() => {
              const row = params.row.id;
              deleteFn
                .mutateAsync(row)
                .then(() => router.reload())
                .catch((err) => console.log(err));
            }}
          />
        ];
      }
    }
  ];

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
          rows={abuseReportType ?? []}
          loading={isLoading}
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
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigAbuseReport.messages);

  return {
    props: {
      messages
    }
  };
}
