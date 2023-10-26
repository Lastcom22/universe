/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import { Button, Tooltip } from '@mui/material';
import parse from 'html-react-parser';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import TableCell from '@mui/material/TableCell';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Dialog, DialogActions, DialogContent, DialogTitle, Tab, Tabs } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid-premium';
import type {
  Page,
  PagesCollectionItems,
  PageCollectionItemAttachment,
  PageItemToTranslation,
  Language,
  pageToLanguage,
  Directory
} from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ArticleIcon from '@mui/icons-material/Article';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import VideoFileIcon from '@mui/icons-material/VideoFile';
import Link from 'next/link';
import Image from 'next/image';

export type ItemCollection = Page & { PagesCollectionItems: (PagesCollectionItems & { attachments: PageCollectionItemAttachment[] })[] };

const CollectionContents = ({ id, page, setLoading }: { id: string; page: ItemCollection; setLoading: (it: boolean) => void }) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();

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
        const type = params.row.type;
        if (type === 'ARCHIVE') {
          return (
            <div>
              <Tooltip title={t('tooltipDirectory')}>
                <InsertDriveFileIcon />
              </Tooltip>
            </div>
          );
        } else if (type === 'ARTICLE') {
          return (
            <Tooltip title={t('tooltipHome')}>
              <ArticleIcon />
            </Tooltip>
          );
        } else if (type === 'LINK') {
          return (
            <Tooltip title={t('tooltipCollection')}>
              <InsertLinkIcon />
            </Tooltip>
          );
        } else if (type === 'MODAL') {
          return (
            <Tooltip title={t('tooltipCollection')}>
              <ArticleIcon />
            </Tooltip>
          );
        } else if (type === 'VIDEO') {
          return (
            <Tooltip title={t('tooltipCollection')}>
              <VideoFileIcon />
            </Tooltip>
          );
        } else {
          return null;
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
        <Button
          onClick={() => {
            router.push(`../create/pageCollection/${id}/AddItemArchive`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addFile')}{' '}
        </Button>
        <Button
          onClick={() => {
            router.push(`../create/pageCollection/${id}/AddItemLink`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addLink')}{' '}
        </Button>
        <Button
          onClick={() => {
            router.push(`../create/pageCollection/${id}/AddItemArticle`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addArticle')}{' '}
        </Button>
        <Button
          onClick={() => {
            router.push(`../create/pageCollection/${id}/AddItemModal`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addModalArticle')}{' '}
        </Button>
        <Button
          onClick={() => {
            router.push(`../create/pageCollection/${id}/AddItemVideo`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('addVideo')}{' '}
        </Button>
        <Button
          onClick={() => {
            router.push(`/${page.path}`).catch((err) => console.log(err));
          }}
          className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
        >
          {t('see')}{' '}
        </Button>
      </div>
      <DataGridPremium columns={columns} rows={page.PagesCollectionItems} />
      {action === 'DEL' && (
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{t('remove_repository_item_title')}</DialogTitle>
          <DialogContent>{t('remove_repository_item', { name: selected.name })}</DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setOpen(true);
              }}
              className="mb-5 mr-2 border border-solid border-blue-500 bg-white"
            >
              {t('see')}{' '}
            </Button>
            <Button onClick={doRemove} className="mb-5 mr-2 border border-solid border-blue-500 bg-white">
              {t('see')}{' '}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
};

const CollectionPageEdit = ({
  id,
  page,
  getLanguageId
}: {
  id: string;
  languages: Language[];
  page: Page &
    ItemCollection & {
      categories: FullRepositoryCategory[];
      pageInfo: (pageToLanguage & { language: Language })[];
      directory: (Directory & { directoryPage: Page & { pageInfo: (pageToLanguage & { language: Language })[] } })[];
    };
} & WithLanguageProps) => {
  const t = useTranslations('AdminCms');
  const LanguageId = getLanguageId();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const info = page.pageInfo.find((x) => x.languageId === LanguageId) ?? page.pageInfo[0];
  const infoDirectory =
    page.directory[0]?.directoryPage?.pageInfo?.find((x) => x.languageId === LanguageId) ??
    page.directory[0]?.directoryPage?.pageInfo[0] ??
    null;

  return (
    <>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('content')} />
        <Tab label={t('details')} />
      </Tabs>
      <TabPanel value={tab} index={0}>
        <CollectionContents page={page} setLoading={setLoading} id={id} />
      </TabPanel>
      <TabPanel value={tab} index={1}>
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
                <TableCell align="left">{parse(info?.name ?? '')}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('linkedPage')}</TableCell>
                <TableCell align="left">
                  <Link
                    href={`/${page.directory[0]?.directoryPage.path ?? ''}`}
                    target="_blank"
                    className="text-blue-700 hover:text-orange-500"
                  >
                    {infoDirectory?.name ?? ''}
                  </Link>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('body')}</TableCell>
                <TableCell align="left">{parse(info?.description ?? '')}</TableCell>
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
      {loading && <LoadingCircle />}
    </>
  );
};

export default withLanguage(CollectionPageEdit);
