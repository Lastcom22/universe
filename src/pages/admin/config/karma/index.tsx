/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef } from '@mui/x-data-grid-premium';
import { type Karma } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useRouter } from 'next/router';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const ConfigKarma = () => {
  const router = useRouter();
  const karma = api.karma.getAll.useQuery();
  const UpdateKarma = api.karma.update.useMutation();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef
  });
  const localeText = LangDataGrid();
  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 240 },
    {
      field: 'code',
      headerName: 'Code',
      renderCell(params) {
        return <>{params.value ?? ''}</>;
      }
    },
    {
      field: 'name',
      headerName: 'Name',
      width: 300,
      editable: true,
      renderCell(params) {
        return <div className={`p-2`}>{params.value ?? ''}</div>;
      }
    },
    {
      field: 'value',
      headerName: 'Value',
      width: 50,
      editable: true,
      renderCell(params) {
        return <div className={`p-2`}>{params.value ?? 0}</div>;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      width: 200,
      getActions(params) {
        return [
          <GridActionsCellItem showInMenu key={'view'} label={'edit'} onClick={redirect(`./karma/${params.id}/edit`)} />,
        ];
      }
    },

  ];
  const rows = karma.data;

  return (
    <>
      <div className="min-h-fit w-full bg-white sm:h-[500px] h-[600px]" >
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={rows ?? []}
          loading={karma.isLoading}
          columns={columns}
          processRowUpdate={(newRow) => {
            const nRow = newRow as Karma
            UpdateKarma.mutateAsync({
              id: nRow.id,
              name: nRow.name,
              value: Number(nRow.value),
            })
              .then(() => router.reload())
              .catch((err) => console.log(err))
          }}
          initialState={initialState}
          pagination
          checkboxSelection
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default ConfigKarma;
ConfigKarma.messages = ['ConfigKarma', ...Admin.messages, ...Layout.messages];
ConfigKarma.getLayout = function getLayout(page: ReactElement) {
  return <Layout namePage='settings' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigKarma.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  return {
    props: {
      messages,
      setting
    }
  };
}
