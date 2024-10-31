/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { Tab, Tabs } from '@mui/material';
import type { Language, Page, PageToWidget, Widget, pageToLanguage } from '@prisma/client';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type Repository } from './RepositoryPageEdit';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { DataGridPremium, GridActionsCellItem, type GridColDef } from '@mui/x-data-grid-premium';
import { api } from '@/utils/api';
import SelectWithTitle from '../../SelectWithTitle';
import type { PageRepositoryCategory, RepositoryCategoryToTranslation } from '@prisma/client';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

type TranslatedCategory = RepositoryCategoryToTranslation & { lang: Language };
export type FullRepositoryCategory = PageRepositoryCategory & { translations: TranslatedCategory[] };

export type WidgetType = PageToWidget & { widget: Widget };
type PageType = Page &
  Repository & { categories: FullRepositoryCategory[]; pageInfo: (pageToLanguage & { language: Language })[] } & { widgets: WidgetType[] };

const SimpleHtmlPageEdit = ({
  id,
  page,
  widgets,
  getLanguageId
}: { id: string; page: PageType; widgets: Widget[] } & WithLanguageProps) => {
  const t = useTranslations('AdminCms');
  const LanguageId = getLanguageId();
  const langUser = useUserLanguage();
  const localeText = LangDataGrid();
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  const update = api.pages.update.useMutation();
  const updateWidget = api.pages.updateWidget.useMutation();
  const deleteWidget = api.pages.deleteWidGet.useMutation();

  const [widgetId, setWidgetId] = useState<string>('-1');

  const removeWidget = (widgetToPageId: string) => () => {
    if (window.confirm(t('confirmDeleteItems'))) {
      if (widgetToPageId !== '-1') {
        deleteWidget
          .mutateAsync({
            id: widgetToPageId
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
          type: 'SIMPLE',
          widgets: {
            id: widgetId,
            PageToWidgetId: page.widgets.find((w) => w.widgetId)?.id ?? ''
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
      getActions: (params) => [
        <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`${id}/${params.row.id}`)} />,
        <GridActionsCellItem showInMenu key={'remove'} label="Remove" onClick={removeWidget(params.row.id)} />
      ]
    }
  ];

  const handleClose = () => {
    setWidgetId('-1');
    setOpen(false);
  };

  const info = page.pageInfo.find((x) => x.languageId === LanguageId) ?? page.pageInfo[0];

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
        <Tab label={t('details')} />
        <Tab label={t('content')} />
      </Tabs>
      <TabPanel value={tab} index={0} className="h-full">
        <TableContainer component={Paper}>
          <div className="" style={{ height: 500 }}>
            <DataGridPremium
              columns={columns}
              localeText={localeText}
              rows={page.widgets ?? []}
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
        </TableContainer>
      </TabPanel>
      <TabPanel value={tab} index={1} className="h-full">
        <TableContainer component={Paper}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell colSpan={3}>{t('pageDetails')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell align="left">ID</TableCell>
                <TableCell align="left">{page.id}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('Translations')}</TableCell>
                <TableCell align="left">
                  {page.pageInfo.map((l, i) => (
                    <Chip className="mr-2" key={i} label={l.language.name} />
                  ))}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('title')}</TableCell>
                <TableCell align="left" className="quill-content">
                  {parse(info?.name ?? '')}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('body')}</TableCell>
                <TableCell align="left" className="quill-content">
                  {parse(info?.description ?? '')}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('menuSelect')}</TableCell>
                <TableCell align="left">
                  <Chip className="mr-2" label={page.menu ? t('YEAH') : t('No')} />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('emailSelect')}</TableCell>
                <TableCell align="left">
                  <Chip className="mr-2" label={page.email ? t('YEAH') : t('No')} />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('Slug')}</TableCell>
                <TableCell align="left">{page.path}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('createArt')}</TableCell>
                <TableCell align="left">{page.createdAt as unknown as string}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('updateArt')}</TableCell>
                <TableCell align="left">{page.updatedAt as unknown as string}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('imagen')}</TableCell>
                <TableCell align="left">
                  {page.image && <Image src={page.image ?? ''} width={320} height={180} alt="Imagen de la page"></Image>}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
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

export default withLanguage(SimpleHtmlPageEdit);
