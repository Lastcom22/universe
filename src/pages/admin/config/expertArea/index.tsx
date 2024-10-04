/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import {
  DataGridPremium,
  type GridColDef,
  useGridApiRef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem
} from '@mui/x-data-grid-premium';
import type { ExpertForm } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { type ReactElement } from 'react';
import Admin from '..';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ExpertAreaConfig = ({ forms }: { forms: ExpertForm[] }) => {
  const apiRef = useGridApiRef();
  const t = useTranslations('AdminConfig');
  const router = useRouter();
  const localeText = LangDataGrid();
  const activate = api.revision.activateForm.useMutation();

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['__check__']
      },
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const doActivate = (id: string) => {
    activate
      .mutateAsync({
        id,
        active: !forms.find((f) => f.id === id)!.active
      })
      .then(() => {
        return router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const columns: GridColDef<ExpertForm>[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    { field: 'name', headerName: 'Name', width: 200, pinnable: true },
    { field: 'type', headerName: 'Type', width: 200, pinnable: true },
    { field: 'active', headerName: 'Active', width: 200, type: 'boolean' },
    {
      field: 'actions',
      type: 'actions',
      getActions: (params) => [
        <GridActionsCellItem
          showInMenu
          key={'activate'}
          label={params.row.active ? t('deactivate') : t('activate')}
          onClick={() => {
            doActivate(params.id as string);
          }}
        />,
        <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`/admin/config/expertArea/${params.id}/edit`)} />
      ]
    }
  ];

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={forms ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default ExpertAreaConfig;
ExpertAreaConfig.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ExpertAreaConfig.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ExpertAreaConfig.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const forms = await prisma.expertForm.findMany();

  return {
    props: {
      messages,
      setting,
      forms
    }
  };
}
