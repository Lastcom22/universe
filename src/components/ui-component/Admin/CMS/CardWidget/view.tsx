import { api } from '@/utils/api';
import { Button } from '@mui/material';
import {
  DataGridPremium,
  GridActionsCellItem,
  type GridColDef,
  type GridValueGetterParams,
  type GridRenderCellParams
} from '@mui/x-data-grid-premium';
import type { PageToWidget, cardWidget, translationsCardWidget } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import React, { useState } from 'react';
import AddItemCardWidget from './create/create';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

export type contentTypeCardWidget = {
  id: string;
};

const CardWidgetViewItem = ({
  widget,
  content,
  getLanguageId
}: { widget: PageToWidget; content: { ids: contentTypeCardWidget[] } } & WithLanguageProps) => {
  const t = useTranslations('AdminConfig');
  const router = useRouter();
  const langId = getLanguageId();
  const langUser = useUserLanguage();
  const localeText = LangDataGrid();

  const [create, setCreate] = useState<boolean>(false);
  const ids = content.ids?.map((id) => id);
  const allIds = ids?.map((item) => item.id);

  const { data, isLoading, refetch } = api.cardWidget.getAll.useQuery({ id: allIds ?? [] });

  const deleteMutation = api.cardWidget.delete.useMutation();

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const doRemove = (id: string) => {
    const shouldDelete = window.confirm(t('confirmDeleteItems'));

    if (shouldDelete) {
      deleteMutation
        .mutateAsync({ id: id })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          refetch().catch((err) => console.log(err));
        });
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: 'Title',
      width: 200,
      filterable: false,
      pinnable: true,
      renderCell(params: GridRenderCellParams<cardWidget & { translations: translationsCardWidget[] }>) {
        return params.row.translations.find((lan) => lan.langId === langId)?.title ?? params.row.translations[0]?.title;
      }
    },
    {
      field: 'createdAt',
      width: 220,
      headerName: t('createdAt'),
      valueGetter(params: GridValueGetterParams<cardWidget>) {
        return `${DateTimeFormat(new Date(params.row.createdAt), langUser[1]) ?? ''}`;
      }
    },
    {
      field: 'updatedAt',
      width: 220,
      headerName: t('updatedAt'),
      valueGetter(params: GridValueGetterParams<cardWidget>) {
        return `${DateTimeFormat(new Date(params.row.updatedAt), langUser[1]) ?? ''}`;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        return [
          <GridActionsCellItem
            showInMenu
            key={'view'}
            label={t('view')}
            onClick={redirect(`/admin/config/cardWidget/${params.id}/view`)}
          />,
          <GridActionsCellItem
            showInMenu
            key={'edit'}
            label={t('edit')}
            onClick={redirect(`/admin/config/cardWidget/${params.id}/update`)}
          />,
          <GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => doRemove(params.id as string)} />
        ];
      }
    }
  ];

  if (isLoading || !data) {
    return <>...</>;
  }

  if (create) {
    return <AddItemCardWidget widget={widget} content={content} />;
  }

  return (
    <>
      <div className="w-full bg-white pb-9" style={{ height: 500 }}>
        <div className="my-3">
          <Button
            onClick={() => {
              setCreate(true);
            }}
            className="mr-2 border border-solid border-blue-500 bg-white"
          >
            {t('addCard')}
          </Button>
        </div>
        <DataGridPremium columns={columns} localeText={localeText} pagination rows={data} />
      </div>
    </>
  );
};

export default withLanguage(CardWidgetViewItem);
