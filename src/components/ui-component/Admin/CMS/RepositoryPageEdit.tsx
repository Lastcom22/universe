/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import {
  Chip,
  Dialog,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tooltip
} from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid-premium';
import type {
  Page,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageItemToTranslation,
  Language,
  pageToLanguage
} from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import DescriptionIcon from '@mui/icons-material/Description';
import type { WidgetType } from './SimplePageEdit';
import Link from 'next/link';
import Image from 'next/image';
import type { FullRepositoryCategory } from './PageSimpleHtml';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';

export type Repository = Page & { repositoryItems: (PageRepositoryItem & { attachments: PageRepositoryItemAttachment[] })[] };

const RepositoryContents = ({ id, page, setLoading }: { id: string; page: Repository; setLoading: (it: boolean) => void }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const localeText = LangDataGrid();

  const deleteMutation = api.pages.removeItemRepository.useMutation();

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const doRemove = (id: string) => {
    const shouldDelete = window.confirm(t('confirmDeleteItems'));

    if (shouldDelete) {
      setLoading(true);
      deleteMutation
        .mutateAsync({ id: id })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
          router.reload();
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
      renderCell(params: GridRenderCellParams<PageRepositoryItem & { translations: PageItemToTranslation[] }>) {
        return params.row.translations.length ? params.row.translations[0]?.title : '';
      }
    },
    {
      field: 'IconTypes',
      headerName: 'Type',
      renderCell(params: GridRenderCellParams<PageRepositoryItem & { translations: PageItemToTranslation[] }>) {
        const type = params.row.type;
        if (type === 'ATTACHMENT') {
          return (
            <div>
              <Tooltip title={t('archived')}>
                <DescriptionIcon />
              </Tooltip>
            </div>
          );
        } else {
          return (
            <Tooltip title={t('Link')}>
              <InsertLinkIcon />
            </Tooltip>
          );
        }
      }
    },
    {
      field: 'createdAt',
      width: 220,
      headerName: t('createdAt')
    },
    {
      field: 'updatedAt',
      width: 220,
      headerName: t('updatedAt')
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        return [
          <GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`../viewItemRepository/${params.id}`)} />,
          <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`../update/${params.id}/itemsRepository`)} />,
          <GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => doRemove(params.id as string)} />
        ];
      }
    }
  ];

  return (
    <div className="" style={{ height: 500 }}>
      <div>
        <Button
          onClick={() => {
            router.push(`../create/pageRepository/${id}/addArchive`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addFile')}
        </Button>
        <Button
          onClick={() => {
            router.push(`../create/pageRepository/${id}/addLink`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addLink')}
        </Button>
        <Link href={`${id}/categories/create`}>
          <Button className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('category.create_category')}</Button>
        </Link>
        <Button
          onClick={() => {
            router.push(`/${page.path ?? ''}`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid bg-blue-500 text-white"
        >
          {t('see')}{' '}
        </Button>
      </div>
      <DataGridPremium columns={columns} localeText={localeText} pagination rows={page.repositoryItems} />
    </div>
  );
};

const RepositoryCategories = ({
  id,
  page,
  setLoading,
  getLanguageId
}: {
  id: string;
  page: Page & Repository & { categories: FullRepositoryCategory[] };
  setLoading: (it: boolean) => void;
} & WithLanguageProps) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const LanguageId = getLanguageId();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState({ name: '', id: '' });
  const [action, setAction] = useState<'DEL' | null>(null);
  const deleteMutation = api.pages.removeRepositoryCategory.useMutation();
  const localeText = LangDataGrid();

  const doRemove = () => {
    setOpen(false);
    setLoading(true);
    if (selected.id) {
      deleteMutation
        .mutateAsync({ id: selected.id })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
          router.reload();
        });
    }
  };
  const deleteRow = (itemId: string, name: string) => {
    setSelected({ id: itemId, name: name });
    setAction('DEL');
    setOpen(true);
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'name',
      headerName: 'Category',
      width: 300,
      filterable: false,
      pinnable: true,
      renderCell(params: GridRenderCellParams<PageRepositoryItem & { translations: PageItemToTranslation[] }>) {
        const info = params.row.translations.find((x) => x.langId === LanguageId)?.title ?? params.row.translations[0]?.title;
        return info ?? '';
      }
    },
    {
      field: 'createdAt',
      width: 220,
      headerName: t('createdAt')
    },
    {
      field: 'updatedAt',
      width: 220,
      headerName: t('updatedAt')
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        const info =
          params.row.translations.find((x: { langId: string }) => x.langId === LanguageId)?.title ?? params.row.translations[0]?.title;
        return [
          <GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => deleteRow(params.id as string, info as string)} />,
          <GridActionsCellItem
            showInMenu
            key={'Update'}
            label="Edit"
            onClick={() => router.push(`${id}/categories/${params.id}/update`).catch((err) => console.log(err))}
          />
        ];
      }
    }
  ];

  return (
    <>
      <div>
        <DataGridPremium columns={columns} localeText={localeText} pagination rows={page.categories} />
      </div>
      {action === 'DEL' && (
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{t('remove_repository_item_title')}</DialogTitle>
          <DialogContent>{t('remove_repository_item', { name: selected.name })}</DialogContent>
          <DialogActions>
            <Button className="mb-5 mr-2 border border-solid border-blue-500 bg-white" onClick={doRemove}>
              {t('remove_repository_item_remove')}
            </Button>
            <Button className="mb-5 mr-2 border border-solid border-blue-500 bg-white" onClick={() => setOpen(false)}>
              {t('remove_repository_item_cancel')}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
};

const RepositoryPageEdit = ({
  id,
  page,
  getLanguageId
}: {
  id: string;
  languages: Language[];
  page: Page &
    Repository & { categories: FullRepositoryCategory[] } & { widgets: WidgetType[] } & {
      pageInfo: (pageToLanguage & { language: Language })[];
    };
} & WithLanguageProps) => {
  const t = useTranslations('AdminCms');
  const LanguageId = getLanguageId();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const info = page.pageInfo.find((x) => x.languageId === LanguageId) ?? page.pageInfo[0];

  return (
    <>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('content')} />
        <Tab label={t('categories')} />
        <Tab label={t('details')} />
      </Tabs>
      <TabPanel value={tab} index={0}>
        <RepositoryContents page={page} setLoading={setLoading} id={id} />
      </TabPanel>
      <TabPanel value={tab} index={1}>
        <RepositoryCategories page={page} setLoading={setLoading} id={id} getLanguageId={getLanguageId} />
      </TabPanel>
      <TabPanel value={tab} index={2}>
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
                  {page.pageInfo.map((l) => (
                    <Chip className="mr-2" key={l.id} label={l.language.name} />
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
      {loading && <LoadingCircle />}
    </>
  );
};

export default withLanguage(RepositoryPageEdit);
