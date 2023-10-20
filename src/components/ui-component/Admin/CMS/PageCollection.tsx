import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import { Button } from '@mui/material';
import Loader from '@/components/ui-component/Loader';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import { Dialog, DialogActions, DialogContent, DialogTitle, Tab, Tabs } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef } from '@mui/x-data-grid-premium';
import type { Language, Page, PageToWidget, Widget } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useMemo, useState } from 'react';
import PageDetails from './PageDetails';
import { type Repository } from './RepositoryPageEdit';

export type WidgetType = PageToWidget
type PageType = Page & Repository & { categories: FullRepositoryCategory[] } & { widgets: WidgetType[] };

const CollectionPageEdit = ({ id, page, languages }: { id: string; page: PageType; languages: Language[] }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const update = api.pages.update.useMutation();
  const updateWidget = api.pages.updateWidget.useMutation();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [widgetId, setWidgetId] = useState<string>('-1');

  const removeWidget = (widgetId: string) => () => {
    if (widgetId !== '-1') {
      update
        .mutateAsync({
          id,
          widgets: {
            id: widgetId
          },
          action: 'DEL'
        })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.error(err);
        });
    }
  };


  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'widget',
      headerName: 'Name',
      renderCell(params) {
        return (params as { value: Widget }).value.name;
      }
    },
    {
      field: 'position',
      headerName: 'Order',
      editable: true
    },
    {
      field: 'createdAt',
      headerName: 'Created At',
      renderCell(params) {
        return new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' }).format(params.value as Date);
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions: (params) => [
        <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`${id}/${params.id}`)} />,
        <GridActionsCellItem showInMenu key={'remove'} label="Remove" onClick={removeWidget(params.id as string)} />
      ]
    }
  ];

  const handleClose = () => {
    setWidgetId('-1');
    setOpen(false);
  };

  const formattedRows = useMemo(() => page.widgets.map((w) => ({ ...w, id: w.widgetId })), [page]);

  return (
    <>
      <div>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addFile')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addLink')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addArticle')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addModalArticle')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addVideo')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('see')} </Button>
      </div>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('content')} />
        <Tab label={t('details')} />
      </Tabs>
      <TabPanel value={tab} index={0} className="h-full">
        <div className="" style={{ height: 800 }}>
          <DataGridPremium
            columns={columns}
            rows={formattedRows}
            processRowUpdate={(newRow) => {
              const castedRow = newRow as WidgetType & { id: string };
              if (isNaN(castedRow.position)) {
                return;
              }
              updateWidget
                .mutateAsync({
                  id: castedRow.pageId,
                  widgetId: castedRow.widgetId,
                  position: castedRow.position
                })
                .then(() => {
                  router.reload();
                })
                .catch((err) => {
                  console.error(err);
                });
            }}
            onProcessRowUpdateError={(err) => {
              console.log(err);
            }}
          />
        </div>
      </TabPanel>
      <TabPanel value={tab} index={1}>
        {loading && <Loader />}
      </TabPanel>
    </>
  );
};

export default CollectionPageEdit;
