import Button from '@/components/ui-component/Button';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, Modal } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef } from '@mui/x-data-grid-premium';
import type { Page, PageToWidget, Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';
import Admin from '../../';

const EditPage = ({
  id,
  page,
  widgets
}: {
  id: string;
  page: Page & { widgets: PageToWidget & { widget: Widget } };
  widgets: Widget[];
}) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const update = api.pages.update.useMutation();
	const updateWidget = api.pages.updateWidget.useMutation();
  const [open, setOpen] = useState(false);
  const [widgetId, setWidgetId] = useState<string>('-1');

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
        return params.value.name;
      }
    },
		{
			field: 'position',
			headerName: 'Order',
			editable: true,
		},
    {
      field: 'actions',
      type: 'actions',
      getActions: (params) => [
        <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`${id}/${params.id}`)} />,
        <GridActionsCellItem showInMenu key={'remove'} label="Remove" onClick={removeWidget(params.id as string)} />
      ]
    }
  ];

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

  const handleClose = () => {
    setWidgetId('-1');
    setOpen(false);
  };
  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <h1>{page.title}</h1>
        <Button
          primary
          label={t('add_widget_btn')}
          onClick={() => {
            setOpen(true);
          }}
        />
        <DataGridPremium 
					columns={columns} 
					rows={page.widgets.map((w) => ({ ...w, id: w.widgetId }))} 
					processRowUpdate={(newRow, oldRow) => {
						console.log({newRow, oldRow});
						if (isNaN(newRow.position)) {
							return
						}
						updateWidget.mutateAsync({
							id: newRow.pageId,
							widgetId: newRow.widgetId,
							position: parseInt(newRow.position)
						}).then(() => {
							router.reload()
						})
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
            <Button onClick={handleClose} label={t('add_widget_cancel')} />
            <Button primary onClick={addWidget} label={t('add_widget_btn')} />
          </DialogActions>
        </Dialog>
      </div>
    </>
  );
};

export default EditPage;

EditPage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
EditPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditPage.messages);
  const { id } = context.query;

  const page = await prisma.page.findUniqueOrThrow({
    where: {
      id
    },
    include: {
      widgets: {
        include: {
          widget: true
        }
      }
    }
  });

  const widgets = await prisma.widget.findMany();

  return {
    props: {
      messages,
      id,
      page,
      widgets
    }
  };
}
