import Button from '@/components/ui-component/Button';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef } from '@mui/x-data-grid-premium';
import type { Page, PageToWidget, Widget } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useMemo, useState } from 'react';

export type WidgetType = PageToWidget & { widget: Widget };
type PageType = Page & { widgets: WidgetType[] };

const SimplePageEdit = ({ id, page, widgets }: { id: string; page: PageType; widgets: Widget[] }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const update = api.pages.update.useMutation();
  const updateWidget = api.pages.updateWidget.useMutation();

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

  const addWidget = () => {
    if (widgetId !== '-1') {
      update
        .mutateAsync({
          id,
          widgets: {
            id: widgetId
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
      <Button
        classButton='text-white mb-5'
        label={t('add_widget_btn')}
        onClick={() => {
          setOpen(true);
        }}
      />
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
          <Button classButton='text-white' onClick={handleClose} label={t('add_widget_cancel')} />
          <Button classButton='text-white' onClick={addWidget} label={t('add_widget_btn')} />
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SimplePageEdit;
