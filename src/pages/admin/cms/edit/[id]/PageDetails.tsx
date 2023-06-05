/* eslint-disable @typescript-eslint/no-unsafe-return */
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import Button from '@/components/ui-component/Button';
import { api } from '@/utils/api';
import { IconButton, TextField } from '@mui/material';
import type {
  Page,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  Language,
  Prisma
} from '@prisma/client';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import EditIcon from '@mui/icons-material/Edit';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import HTMLWidget, { type HTMLContent } from './[widgetId]/HTMLWidget';
import { type WidgetType } from './SimplePageEdit';

type Repository = { repositoryItems: (PageRepositoryItem & { attachments: PageRepositoryItemAttachment[] })[] };

const PageDetails = ({
  id,
  page,
  showContent,
  languages,
  setLoading
}: {
  id: string;
  page: Page & Repository & { categories: FullRepositoryCategory[] } & { widgets: WidgetType[] };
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
  const [widget, setWidget] = useState<{ widgetId: string; content: Prisma.JsonValue }>({
    widgetId: bodyWidget?.widgetId ?? '',
    content: bodyWidget?.content ?? {}
  });

  const [updating, setUpdating] = useState(false);

  return (
    <>
      <IconButton color={updating ? 'secondary' : 'primary'} aria-label="delete" size="small" onClick={() => setUpdating(!updating)}>
        <EditIcon fontSize="inherit" />
      </IconButton>
      {updating && (
        <Button
          primary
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
      <div className="flex flex-col gap-5">
        {!updating && (
          <div className="flex gap-5 align-middle">
            <h3>{t('page.title')}</h3>
            <p>{page.title}</p>
          </div>
        )}
        {updating && <TextField value={title} onChange={(ev) => setTitle(ev.target.value)} />}

        {!updating && (
          <div className="flex gap-5 align-middle">
            <h3>{t('page.path')}</h3>
            <p>{page.path ?? ''}</p>
          </div>
        )}
        {updating && <TextField value={path} onChange={(ev) => setPath(ev.target.value)} />}
        {!updating && showContent && (
          <div className="flex gap-5 align-middle">
            <h3>{t('content')}</h3>
            <p>-</p>
          </div>
        )}
        {updating && showContent && (
          <HTMLWidget
            langs={languages}
            updateFn={(content) => {
              setWidget({ widgetId: widget.widgetId, content: content });
            }}
            content={widget?.content as unknown as HTMLContent}
          />
        )}
        {!updating && (
          <div className="flex gap-5 align-middle">
            <h3>{t('page.type')}</h3>
            <p>{type === 'PAGE' ? 'Page' : 'Repository'}</p>
          </div>
        )}
        {
          <div className="flex gap-5 align-middle">
            <h3>{t('page.createdAt')}</h3>
            <p>{page.createdAt as unknown as string}</p>
          </div>
        }
        {
          <div className="flex gap-5 align-middle">
            <h3>{t('page.updatedAt')}</h3>
            <p>{page.updatedAt as unknown as string}</p>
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

export default PageDetails;
