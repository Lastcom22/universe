/* eslint-disable @typescript-eslint/no-unsafe-return */
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import { Button, Tooltip } from '@mui/material';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import { Dialog, DialogActions, DialogContent, DialogTitle, Tab, Tabs } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid-premium';
import type { Page, PagesCollectionItems, PageCollectionItemAttachment, PageItemToTranslation, Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ArticleIcon from '@mui/icons-material/Article';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import VideoFileIcon from '@mui/icons-material/VideoFile';

export type ItemCollection = { PagesCollectionItems: (PagesCollectionItems & { attachments: PageCollectionItemAttachment[] })[] };

const CollectionContents = ({ id, page, setLoading }: { id: string; page: ItemCollection; setLoading: (it: boolean) => void }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();

  console.log(page)

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState({ name: '', id: '' });
  const [action, setAction] = useState<'DEL' | null>(null);

  const deleteMutation = api.pages.removeRepositoryItem.useMutation();

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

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

  const deleteRow = (itemId: string) => {
    setSelected({ id: itemId, name: itemId });
    setAction('DEL');
    setOpen(true);
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    {
      field: 'title',
      headerName: 'Title',
      width: 200,
      filterable: false,
      pinnable: true,
      renderCell(params: GridRenderCellParams<PagesCollectionItems & { translations: PageItemToTranslation[] }>) {
        return params.row.translations.length ? params.row.translations[0]?.title : '';
      }
    },
    {
      field: 'IconTypes',
      headerName: 'Type',
      renderCell(params: GridRenderCellParams<PagesCollectionItems & { translations: PageItemToTranslation[] }>) {
        const type = params.row.type
        if (type === 'ARCHIVE'){
          return <div><Tooltip title={t('tooltipDirectory')}><InsertDriveFileIcon /></Tooltip></div>;
        }else if (type === 'ARTICLE'){
          return <Tooltip title={t('tooltipHome')}><ArticleIcon /></Tooltip>
        }else if (type === 'LINK'){
          return <Tooltip title={t('tooltipCollection')}><InsertLinkIcon /></Tooltip>
        }else if (type === 'MODAL'){
          return <Tooltip title={t('tooltipCollection')}><ArticleIcon /></Tooltip>
        }else if (type === 'VIDEO'){
          return <Tooltip title={t('tooltipCollection')}><VideoFileIcon /></Tooltip>
        }else {
          return null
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
          <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`${id}/repository/${params.id}`)} />,
          <GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => deleteRow(params.id as string)} />
        ];
      }
    }
  ];

  return (
    <div className="" style={{ height: 800 }}>
      <div>
        <Button onClick={() => { router.push(`../create/pageCollection/${id}/AddItemArchive`).catch((err)=> console.log(err))}} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addFile')} </Button>
        <Button onClick={() => { router.push(`../create/pageCollection/${id}/AddItemLink`).catch((err)=> console.log(err))}} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addLink')} </Button>
        <Button onClick={() => { router.push(`../create/pageCollection/${id}/AddItemArticle`).catch((err)=> console.log(err)) }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addArticle')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addModalArticle')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('addVideo')} </Button>
        <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('see')} </Button>
      </div>
      <DataGridPremium columns={columns} rows={page.PagesCollectionItems} />
      {action === 'DEL' && (
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{t('remove_repository_item_title')}</DialogTitle>
          <DialogContent>{t('remove_repository_item', { name: selected.name })}</DialogContent>
          <DialogActions>
          <Button onClick={() => { setOpen(true); }} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('see')} </Button>
          <Button onClick={doRemove} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">{t('see')} </Button>
          
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
};

const CollectionPageEdit = ({
  id,
  page,
  languages
}: {
  id: string;
  languages: Language[];
  page: Page & ItemCollection & { categories: FullRepositoryCategory[] };
}) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);

  return (
    <>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('content')} />
        <Tab label={t('details')} />
      </Tabs>
      <TabPanel value={tab} index={0}>
        <CollectionContents page={page} setLoading={setLoading} id={id} />
      </TabPanel>
      <TabPanel value={tab} index={2}>
     
      </TabPanel>
      {loading && <LoadingCircle />}
    </>
  );
};

export default CollectionPageEdit;
