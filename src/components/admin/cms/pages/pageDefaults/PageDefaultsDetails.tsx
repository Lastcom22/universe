import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Language, Prisma } from '@prisma/client';
import { useRouter } from 'next/router';
import { IconButton, TextField } from '@mui/material';

import Button from '@/components/ui-component/Button';
import { api } from '@/utils/api';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import HTMLWidget, { type HTMLContent } from '@/components/ui-component/Admin/Widgets/HTMLWidget';
import { type pageViewFull } from '@/pages/admin/cms/edit/[id]';

import EditIcon from '@mui/icons-material/Edit';

const PageDefaultsDetails = ({
  id,
  page,
  showContent,
  languages,
  setLoading
}: {
  id: string;
  page: pageViewFull;
  showContent?: boolean;
  languages: Language[];
  setLoading: (it: boolean) => void;
}) => {
  const bodyWidget = page.widgets.find((w) => w.widget.name === 'HTML');
  const t = useTranslations('AdminCms');
  const [title, setTitle] = useState(page.title);
  const update = api.pages.update.useMutation();
  const [type, setType] = useState(page.type);
  const [path, setPath] = useState(page.path);
  const [widget, setWidget] = useState<{ widgetId: string; content: Prisma.JsonValue; PageToWidgetId: string }>({
    widgetId: bodyWidget?.widgetId ?? '',
    PageToWidgetId: bodyWidget?.id ?? '',
    content: bodyWidget?.content ?? {}
  });

  const router = useRouter();

  const [updating, setUpdating] = useState(false);

  return (
    <>
      <div className="mb-3 flex w-full justify-end">
        <IconButton
          className="h-7 w-7 rounded-full shadow-md"
          color={updating ? 'secondary' : 'primary'}
          aria-label="delete"
          size="small"
          onClick={() => setUpdating(!updating)}
        >
          <EditIcon fontSize="inherit" />
        </IconButton>
      </div>
      {updating && (
        <Button
          classButton="text-white"
          label={t('update_btn')}
          onClick={() => {
            setLoading(true);
            update
              .mutateAsync({
                id,
                title,
                path: path ?? undefined,
                type: 'PAGE',
                widgets: { id: widget.widgetId, PageToWidgetId: widget.PageToWidgetId, content: widget?.content },
                action: 'UPD'
              })
              .then(() => router.reload())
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
            <p className="text-lg text-slate-600">{page.title}</p>
          </div>
        )}
        {updating && <TextField value={title} onChange={(ev) => setTitle(ev.target.value)} />}

        {!updating && (
          <div className="flex gap-4 align-middle">
            <h4>{t('page.path')}</h4>
            <p className="text-lg text-slate-600">{page.path ?? ''}</p>
          </div>
        )}
        {updating && <TextField value={path} onChange={(ev) => setPath(ev.target.value)} />}
        {!updating && showContent && (
          <div className="flex gap-4 align-middle">
            <h4>{t('content')}</h4>
            <p className="text-lg text-slate-600">-</p>
          </div>
        )}
        {updating && showContent && (
          <HTMLWidget
            langs={languages}
            updateFn={(content) => {
              setWidget({ widgetId: widget.widgetId, PageToWidgetId: widget.PageToWidgetId, content: content });
            }}
            content={widget?.content as unknown as HTMLContent}
          />
        )}
        {!updating && (
          <div className="flex gap-4 align-middle">
            <h4>{t('page.type')}</h4>
            <p className="text-lg text-slate-600">{type === 'PAGE' ? 'Page' : 'Repository'}</p>
          </div>
        )}
        {
          <div className="flex gap-4 align-middle">
            <h4>{t('page.createdAt')}</h4>
            <p className="text-lg text-slate-600">{page.createdAt as unknown as string}</p>
          </div>
        }
        {
          <div className="flex gap-4 align-middle">
            <h4>{t('page.updatedAt')}</h4>
            <p className="text-lg text-slate-600">{page.updatedAt as unknown as string}</p>
          </div>
        }
      </div>
      {updating && (
        <SelectWithTitle
          id="edit-cms-page-type"
          options={[{ text: 'Page', value: 'PAGE' }]}
          value={type}
          onChange={(value) => {
            setType(value as 'PAGE');
          }}
        />
      )}
    </>
  );
};

export default PageDefaultsDetails;