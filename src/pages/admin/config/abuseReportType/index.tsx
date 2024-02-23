/* eslint-disable @typescript-eslint/no-misused-promises */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import type { AbuseReportType, AbuseReportTypeToLanguage, Language } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Button, Chip } from '@mui/material';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ConfigAbuseReport = ({ getLanguageId }: WithLanguageProps) => {
  const t = useTranslations('AdminConfig.AbuseReportTypes');
  const { data: abuseReportType, isLoading } = api.abuseReportType.getAll.useQuery();
  const localeText = LangDataGrid();

  const lanId = getLanguageId();
  console.log(lanId);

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
  const deleteFn = api.abuseReportType.delete.useMutation();
  const router = useRouter();

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const columns: GridColDef<AbuseReportType & { abuseReportTypeInfo: (AbuseReportTypeToLanguage & { language: Language })[] }>[] = [
    { field: 'id', headerName: tId, width: 80 },
    {
      field: 'trasnlations',
      headerName: tfieldTranslations,
      filterable: false,
      width: 120,
      renderCell(params) {
        return params?.row.abuseReportTypeInfo.map((l, i) => <Chip className="bg-blue-500 text-white" key={i} label={l.language.name} />);
      }
    },
    {
      field: 'typeName',
      headerName: tfieldTypeName,
      width: 130,
      type:'singleSelect',
      valueOptions() {
        return ['ADVERTISING', 'COPYRIGHTED MATERIAL', 'FAKE', 'INAPPROPRIATE CONTENT', 'OFFENSIVE CONTENT'];
      }
    },
    {
      field: 'abuseReportTypeInfo',
      headerName: tfieldName,
      width: 150,
      valueGetter(params) {
        return params?.row.abuseReportTypeInfo.find((info) => info.languageId === lanId)?.title ?? params.row.abuseReportTypeInfo[0]?.title;
      }
    },
    {
      field: 'createdAt',
      width: 200,
      headerName: tfieldCreated,
      valueGetter(params) {
        return `${formatter.format(new Date(params.row.createdAt)) ?? ''}`;
      }
    },
    {
      field: 'updatedAt',
      width: 200,
      headerName: tfieldLastmodification,
      valueGetter(params) {
        return `${formatter.format(new Date(params.row.updatedAt)) ?? ''}`;
      }
    },
    {
      field: 'actions',
      headerName: tfieldAction,
      type: 'actions',
      getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'view'}
            label={t('view')}
            onClick={() => router.push(`./abuseReportType/${params.row.id}/view`).catch((err) => console.log(err))}
          />,
          <GridActionsCellItem
            showInMenu
            key={'edit'}
            label={t('edit')}
            onClick={() => router.push(`./abuseReportType/${params.row.id}/edit`).catch((err) => console.log(err))}
          />,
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
          localeText={localeText}
          rows={abuseReportType ?? []}
          loading={isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          componentsProps={{
            filterPanel: { sx: { maxWidth: "90vw" } }
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

const app = () => {
  const ConfigLangPage = withLanguage(ConfigAbuseReport);

  return <ConfigLangPage />;
};

export default app;
app.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
app.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, app.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  return {
    props: {
      messages,
      setting
    }
  };
}
