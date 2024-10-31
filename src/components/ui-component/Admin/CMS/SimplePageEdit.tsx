/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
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
import React, { useState } from 'react';
import PageDetails from './PageDetails';
import { type Repository } from './RepositoryPageEdit';
import type { FullRepositoryCategory } from './PageSimpleHtml';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

export type WidgetType = PageToWidget & { widget: Widget };
type PageType = Page & Repository & { categories: FullRepositoryCategory[] } & { widgets: WidgetType[] };

const SimplePageEdit = ({ id, page, widgets, languages }: { id: string; page: PageType; widgets: Widget[]; languages: Language[] }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const langUser = useUserLanguage();
  const update = api.pages.update.useMutation();
  const deleteWidget = api.pages.deleteWidGet.useMutation();
  const updateWidget = api.pages.updateWidget.useMutation();
  const localeText = LangDataGrid();

  const notEdit = ['Contadores', 'lastIdeas', 'ideaimplantada', 'approvedIdeas'];

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [widgetId, setWidgetId] = useState<string>('-1');

  const removeWidget = (PageToWidgetId: string) => () => {
    if (window.confirm(t('confirmDeleteItems'))) {
      if (PageToWidgetId !== '-1') {
        deleteWidget
          .mutateAsync({
            id: PageToWidgetId
          })
          .then(() => {
            router.reload();
          })
          .catch((err) => {
            console.error(err);
          });
      }
    }
  };

  const addWidget = () => {
    if (widgetId !== '-1') {
      update
        .mutateAsync({
          id,
          widgets: {
            id: widgetId,
            PageToWidgetId: page.widgets.find((w) => w.widgetId === widgetId)?.id ?? ''
          },
          action: 'ADD'
        })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.error(err);
        });
    }
    handleClose();
  };

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef<WidgetType>[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'widget',
      headerName: 'Name',
      renderCell(params) {
        return (params as { value: Widget }).value.name;
      }
    },
    {
      field: 'visible',
      headerName: t('visible'),
      type: 'boolean'
    },
    {
      field: 'position',
      headerName: 'Order',
      type: 'number',
      editable: true
    },
    {
      field: 'createdAt',
      headerName: 'Created At',
      renderCell(params) {
        return DateTimeFormat(params.value as Date, langUser[1]);
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions: (params) => {
        if (!notEdit.includes((params.row as { widget: Widget }).widget.label ?? '')) {
          return [
            <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`${id}/${params.row.id}`)} />,
            <GridActionsCellItem showInMenu key={'remove'} label="Remove" onClick={removeWidget(params.id as string)} />
          ];
        } else {
          return [<GridActionsCellItem showInMenu key={'remove'} label="Remove" onClick={removeWidget(params.id as string)} />];
        }
      }
    }
  ];

  const handleClose = () => {
    setWidgetId('-1');
    setOpen(false);
  };

  return (
    <>
      <div>
        <Button
          onClick={() => {
            setOpen(true);
          }}
          className="mb-5 border border-solid border-blue-500 bg-white"
        >
          {t('add_widget_btn')}{' '}
        </Button>
      </div>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('content')} />
        <Tab label={t('details')} />
      </Tabs>
      <TabPanel value={tab} index={0} className="h-full">
        <div>
          <DataGridPremium
            columns={columns}
            rows={page.widgets}
            localeText={localeText}
            processRowUpdate={(newRow) => {
              const castedRow = newRow;
              if (isNaN(castedRow.position)) {
                return castedRow;
              }
              return updateWidget
                .mutateAsync({
                  id: castedRow.id,
                  position: castedRow.position
                })
                .then((data) => {
                  return data;
                })
                .catch((err) => {
                  console.error(err);
                  return castedRow;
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
        {!loading && <PageDetails page={page} setLoading={setLoading} id={id} languages={languages} />}
      </TabPanel>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{t('add_widget_title')}</DialogTitle>
        <DialogContent>
          <SelectWithTitle
            onChange={(value) => setWidgetId(value)}
            value={widgetId}
            options={[{ value: '-1', text: t('select_widget') }, ...widgets.map((w) => ({ value: w.id, text: w.name }))]}
            id={'widgets_select'}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} className="mb-5 border border-solid border-blue-500 bg-white">
            {t('add_widget_cancel')}{' '}
          </Button>
          <Button onClick={addWidget} className="mb-5 border border-solid border-blue-500 bg-white">
            {t('add_widget_btn')}{' '}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SimplePageEdit;
