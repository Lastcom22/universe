/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import Button from '@/components/ui-component/Button';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { IconButton, TextField } from '@mui/material';
import type { Page, PageToWidget, Widget } from '@prisma/client';
import { PageTypes } from '@prisma/client';
import EditIcon from '@mui/icons-material/Edit';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { useState, type ReactElement } from 'react';
import Admin from '../../';
import SimplePageEdit from './SimplePageEdit';
import RepositoryPageEdit from './RepositoryPageEdit';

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
  const update = api.pages.update.useMutation();

  const [title, setTitle] = useState(page.title);
  const [type, setType] = useState<string>(page.type === PageTypes.PAGE ? 'PAGE' : 'REPOSITORY');
  const [path, setPath] = useState(page.path);

  const [updating, setUpdating] = useState(false);

  return (
    <>
      <div>
        <IconButton color={updating ? 'secondary' : 'primary'} aria-label="delete" size="small" onClick={() => setUpdating(!updating)}>
          <EditIcon fontSize="inherit" />
        </IconButton>
        {updating && (
          <Button
            primary
            label={t('update_btn')}
            onClick={() => {
              update
                .mutateAsync({
                  id,
                  title,
                  path: path ?? undefined,
                  type: type as 'PAGE' | 'REPOSITORY'
                })
                .catch((err) => {
                  console.error(err);
                });
            }}
          />
        )}
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        {!updating && <h1>{page.title}</h1>}
        {updating && <TextField value={title} onChange={(ev) => setTitle(ev.target.value)} />}

        {!updating && <p>{page.path}</p>}
        {updating && <TextField value={path} onChange={(ev) => setPath(ev.target.value)} />}

        {!updating && <p>{type === 'PAGE' ? 'Page' : 'Repository'}</p>}
        {updating && (
          <SelectWithTitle
            id="edit-cms-page-type"
            options={[
              { text: 'Page', value: 'PAGE' },
              { text: 'Repository', value: 'REPOSITORY' }
            ]}
            value={type}
            onChange={(value) => {
              setType(value);
            }}
          />
        )}
        {type === 'PAGE' && <SimplePageEdit page={page} id={id} widgets={widgets} />}
        {type === 'REPOSITORY' && <RepositoryPageEdit page={page} id={id} />}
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
      id: id as string
    },
    include: {
      widgets: {
        include: {
          widget: true
        }
      },
      repositoryItems: {
        include: {
          attachments: true,
          translations: true
        }
      }
    }
  });

  const widgets = await prisma.widget.findMany();

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  const formattedPage = {
    ...page,
    createdAt: formatter.format(page.createdAt),
    updatedAt: formatter.format(page.updatedAt),
    repositoryItems: page.repositoryItems.map((item) => ({
      ...item,
      createdAt: formatter.format(item.createdAt),
      updatedAt: formatter.format(item.updatedAt),
      attachments: item.attachments.map((at) => ({
        ...at,
        createdAt: formatter.format(at.createdAt),
        updatedAt: formatter.format(at.updatedAt)
      }))
    }))
  };

  return {
    props: {
      messages,
      id,
      page: formattedPage,
      widgets
    }
  };
}
