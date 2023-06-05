import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import { type Language } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { ClassRegistry } from 'superjson/dist/class-registry';
import { Button } from '@mui/material';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

const ConfigLanguages = () => {
  const router = useRouter();
  const activateFn = api.language.activate.useMutation();
  const t = useTranslations('AdminConfig');
  const Language = api.language.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tname = t('name')
  const tactions = t('actions')
  const tactive = t('active')
  const tabbreviation = t('abbreviation')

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
    { field: 'actions', headerName: tactions, type: 'actions',getActions(params) {
      return [
      <GridActionsCellItem showInMenu key={"activate"} label={t('activate')} onClick={() => {activateFn.mutateAsync({active:!params.row.active, id:params.row.id }).then(()=> router.reload()).catch(err => console.log(err)) } } />
      ]
      },}
    
  ];
  const rows = Language.data;

  return (
    <>
    <div className="flex w-full justify-end">
        <Link href={`./languages/create`}>
          <Button className="border border-solid border-blue-500">{t('add_language')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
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
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ConfigLanguages.messages);

  return {
    props: {
      messages
    }
  };
}
