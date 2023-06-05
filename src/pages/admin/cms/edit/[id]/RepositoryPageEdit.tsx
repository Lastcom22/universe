/* eslint-disable @typescript-eslint/no-unsafe-return */
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import Button from '@/components/ui-component/Button';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import { Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Tab, Tabs, TextField } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid-premium';
import type {
  Page,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageItemToTranslation,
  Language,
  PageToWidget,
  Widget,
  Prisma
} from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import EditIcon from '@mui/icons-material/Edit';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import HTMLWidget, { HTMLContent } from './[widgetId]/HTMLWidget';
import { WidgetType } from './SimplePageEdit';

export type Repository = { repositoryItems: (PageRepositoryItem & { attachments: PageRepositoryItemAttachment[] })[] };

const RepositoryContents = ({ id, page, setLoading }: { id: string; page: Repository; setLoading: (it: boolean) => void }) => {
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
      renderCell(params: GridRenderCellParams<PageRepositoryItem & { translations: PageItemToTranslation[] }>) {
        return params.row.translations.length ? params.row.translations[0]?.title : '';
      }
    },
    {
      field: 'url',
      headerName: 'Url',
      width: 200,
      filterable: false,
      pinnable: true,
      renderCell(params: GridRenderCellParams<PageRepositoryItem & { translations: PageItemToTranslation[] }>) {
        return params.row.translations.length ? params.row.translations[0]?.url : '';
      }
    },
    { field: 'type', headerName: 'Type', width: 200, filterable: false },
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
      <DataGridPremium columns={columns} rows={page.repositoryItems} />
      {action === 'DEL' && (
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{t('remove_repository_item_title')}</DialogTitle>
          <DialogContent>{t('remove_repository_item', { name: selected.name })}</DialogContent>
          <DialogActions>
            <Button classButton='text-white' onClick={() => setOpen(false)} label={t('remove_repository_item_cancel')} />
            <Button classButton='text-white' onClick={doRemove} label={t('remove_repository_item_remove')} />
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
};

const RepositoryCategories = ({
  id,
  page,
  setLoading
}: {
  id: string;
  page: Page & Repository & { categories: FullRepositoryCategory[] };
  setLoading: (it: boolean) => void;
}) => {
  const t = useTranslations();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState({ name: '', id: '' });
  const [action, setAction] = useState<'DEL' | null>(null);
  const deleteMutation = api.pages.removeRepositoryCategory.useMutation();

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
      field: 'name',
      headerName: 'Category',
      width: 200,
      filterable: false,
      pinnable: true,
      renderCell(params: GridRenderCellParams<PageRepositoryItem & { translations: PageItemToTranslation[] }>) {
        return params.row.translations.length ? params.row.translations[0]?.title : '';
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      getActions(params) {
        return [<GridActionsCellItem showInMenu key={'delete'} label="Delete" onClick={() => deleteRow(params.id as string)} />];
      }
    }
  ];

  return (
    <>
      <div className="" style={{ height: 800 }}>
        <DataGridPremium columns={columns} rows={page.categories} />
      </div>
      {action === 'DEL' && (
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{t('remove_repository_item_title')}</DialogTitle>
          <DialogContent>{t('remove_repository_item', { name: selected.name })}</DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)} label={t('remove_repository_item_cancel')} />
            <Button classButton='text-white' onClick={doRemove} label={t('remove_repository_item_remove')} />
          </DialogActions>
        </Dialog>
      )}
    </>
  );
};

const RepositoryDetails = ({
  id,
  page,
  languages,
  setLoading
}: {
  id: string;
  page: Page & Repository & { categories: FullRepositoryCategory[] } & { widgets: WidgetType[] };
  languages: Language[];
  setLoading: (it: boolean) => void;
}) => {
  const bodyWidget = page.widgets.find((w) => w.widget.name === 'HTML');
  const t = useTranslations('AdminCms');
  const [title, setTitle] = useState(page.title);
  const update = api.pages.update.useMutation();
  const [type, setType] = useState(page.type);
  const [path, setPath] = useState(page.path);
  const [widget, setWidget] = useState<{ widgetId: string; content: Prisma.JsonValue }>({
    widgetId: bodyWidget?.widgetId ?? '',
    content: bodyWidget?.content ?? {}
  });

  const [updating, setUpdating] = useState(false);

  return (
    <>
      <div className="flex justify-end w-full mb-3">
        <IconButton className="shadow-md w-7 h-7 rounded-full" color={updating ? 'secondary' : 'primary'} aria-label="delete" size="small" onClick={() => setUpdating(!updating)}>
          <EditIcon fontSize="inherit" />
        </IconButton>
      </div>
      {updating && (
        <Button
          classButton='text-white'
          label={t('update_btn')}
          onClick={() => {
            setLoading(true);
            update
              .mutateAsync({
                id,
                title,
                path: path ?? undefined,
                type: type,
                widgets: { id: widget.widgetId, content: widget?.content },
                action: 'UPD'
              })
              .catch((err) => {
                console.error(err);
              })
              .finally(() => setLoading(false));
          }}
        />
      )}
      <div className="flex flex-col gap-4 border-2 p-3">
        {!updating && (
          <div className="flex gap-4 align-middle">
            <h4>{t('page.title')}</h4>
            <p className='text-lg text-slate-600'>{page.title}</p>
          </div>
        )}
        {updating && <TextField value={title} onChange={(ev) => setTitle(ev.target.value)} />}

        {!updating && (
          <div className="flex gap-4 align-middle">
            <h4>{t('page.path')}</h4>
            <p className='text-lg text-slate-600'>{page.path ?? ''}</p>
          </div>
        )}
        {updating && <TextField value={path} onChange={(ev) => setPath(ev.target.value)} />}
        {!updating && (
          <div className="flex gap-4 align-middle">
            <h4>{t('content')}</h4>
            <p className='text-lg text-slate-600'>-</p>
          </div>
        )}
        {updating && (
          <HTMLWidget
            langs={languages}
            updateFn={(content) => {
              setWidget({ widgetId: widget.widgetId, content: content });
            }}
            content={widget?.content as unknown as HTMLContent}
          />
        )}
        {!updating && (
          <div className="flex gap-4 align-middle">
            <h4>{t('page.type')}</h4>
            <p className='text-lg text-slate-600'>{type === 'PAGE' ? 'Page' : 'Repository'}</p>
          </div>
        )}
        {
          <div className="flex gap-4 align-middle">
            <h4>{t('page.createdAt')}</h4>
            <p className='text-lg text-slate-600'>{page.createdAt as unknown as string}</p>
          </div>
        }
        {
          <div className="flex gap-4 align-middle">
            <h4>{t('page.updatedAt')}</h4>
            <p className='text-lg text-slate-600'>{page.updatedAt as unknown as string}</p>
          </div>
        }
      </div>
      {updating && (
        <SelectWithTitle
          id="edit-cms-page-type"
          options={[
            { text: 'Page', value: 'PAGE' },
            { text: 'Repository', value: 'REPOSITORY' }
          ]}
          value={type}
          onChange={(value) => {
            setType(value as 'PAGE' | 'REPOSITORY');
          }}
        />
      )}
    </>
  );
};

const RepositoryPageEdit = ({
  id,
  page,
  languages
}: {
  id: string;
  languages: Language[];
  page: Page & Repository & { categories: FullRepositoryCategory[] } & { widgets: WidgetType[] };
}) => {
  const t = useTranslations('AdminCms');
  const router = useRouter();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);

  return (
    <>
      <Button
        classButton="mb-10 text-white"
        label={t('add_repository_item_btn')}
        onClick={() => {
          router.push(`${id}/repository`).catch((err) => {
            console.error(err);
          });
        }}
      />
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('content')} />
        <Tab label={t('categories')} />
        <Tab label={t('details')} />
      </Tabs>
      <TabPanel value={tab} index={0}>
        <RepositoryContents page={page} setLoading={setLoading} id={id} />
      </TabPanel>
      <TabPanel value={tab} index={1}>
        <RepositoryCategories page={page} setLoading={setLoading} id={id} />
      </TabPanel>
      <TabPanel value={tab} index={2}>
        <RepositoryDetails page={page} setLoading={setLoading} id={id} languages={languages} />
      </TabPanel>
      {loading && <LoadingCircle />}
    </>
  );
};

export default RepositoryPageEdit;
