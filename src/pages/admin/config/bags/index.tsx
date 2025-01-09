/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { GridActionsCellItem, useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import type { Bag, BagToLanguage, Language } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Button, Chip } from '@mui/material';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

type bags = Bag & {
  bagInfo: BagToLanguage[];
};

const ConfigSacks = () => {
  const t = useTranslations('AdminConfig.Sacks');

  const langUser = useUserLanguage();

  const { data, isLoading } = api.bag.getAll.useQuery();

  const apiRef = useGridApiRef();
  const localeText = LangDataGrid();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const tId = t('fieldId');
  const tfieldTranslations = t('fieldTranslations');
  const tfieldName = t('fieldName');
  const tideas = t('ideas');
  const tfieldAction = t('fieldAction');
  const deleteFn = api.bag.delete.useMutation();
  const router = useRouter();

  const columns: GridColDef<Bag & { bagInfo: (BagToLanguage & { language: Language })[] }>[] = [
    { field: 'id', headerName: tId, width: 80 },
    {
      field: 'trasnlations',
      headerName: tfieldTranslations,
      filterable: false,
      width: 120,
      renderCell(params) {
        return params?.row.bagInfo.map((l, i) => <Chip className="bg-blue-500 text-white" key={i} label={l.language.name} />);
      }
    },
    {
      field: 'name',
      headerName: tfieldName,
      width: 150,
      type: 'string',
      valueGetter(params: GridValueGetterParams<bags>) {
        const name = params.row.bagInfo.find((c) => c.languageId === langUser[0])?.name ?? params.row.bagInfo[0]?.name ?? '';
        return name;
      }
    },
    {
      field: 'ideavisible',
      type: 'boolean',
      headerName: t('visible'),
      width: 60
    },
    {
      field: 'blockVotes',
      type: 'boolean',
      headerName: t('votes'),
      width: 60,
      valueGetter(params) {
        return !params.value;
      }
    },
    {
      field: 'blockComments',
      type: 'boolean',
      headerName: t('comments'),
      width: 60,
      valueGetter(params) {
        return !params.value;
      }
    },
    {
      field: 'blockEdit',
      type: 'boolean',
      headerName: t('edit'),
      width: 60,
      valueGetter(params) {
        return !params.value;
      }
    },
    {
      field: 'hideIdeasInSearchSimilar',
      type: 'boolean',
      headerName: t('searchSimilar'),
      width: 60,
      valueGetter(params) {
        return !params.value;
      }
    },
    {
      field: 'createdAt',
      width: 160,
      headerName: t('createArt'),
      type: 'Date',
      valueGetter(params) {
        return params.value ? DateTimeFormat(new Date(params.value as unknown as number), langUser[1]) : "";
      }
    },
    {
      field: 'updatedAt',
      width: 160,
      headerName: t('updateArt'),
      type: 'Date',
      valueGetter(params) {
        return params.value ? DateTimeFormat(new Date(params.value as unknown as number), langUser[1]) : "";
      }
    },
    {
      field: '_count',
      headerName: tideas,
      width: 100,
      type: 'number',
      valueGetter(params: GridValueGetterParams<bags>) {
        const ideas = params.value.ideas as number;
        return ideas;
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
            onClick={() => router.push(`/admin/config/bags/${params.row.id}/view`)}
          />,
          <GridActionsCellItem
            showInMenu
            key={'update'}
            label={t('update')}
            onClick={() => router.push(`/admin/config/bags/${params.row.id}/update`)}
          />,
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t('delete')}
            onClick={() => {
              const row = params.row;
              if (window.confirm(t('delete'))) {
                deleteFn
                  .mutateAsync(row.id)
                  .then(() => router.reload())
                  .catch((err) => console.log(err));
              }
            }}
          />
        ];
      }
    }
  ];

  return (
    <>
      <div className="flex w-full justify-end">
        <Link href={`./bags/create`}>
          <Button className="border border-solid border-blue-500">{t('addSacks')}</Button>
        </Link>
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={data ?? []}
          loading={isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          slots={{ toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default ConfigSacks;
ConfigSacks.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ConfigSacks.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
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
