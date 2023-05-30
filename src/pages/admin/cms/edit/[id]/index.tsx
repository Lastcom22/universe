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
import RepositoryPageEdit, { type Repository } from './RepositoryPageEdit';
import { useRouter } from 'next/router';
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';

const EditPage = ({
  id,
  page,
  widgets
}: {
  id: string;
  page: Page & { widgets: (PageToWidget & { widget: Widget })[] } & Repository & {categories:FullRepositoryCategory[]};
  widgets: Widget[];
}) => {
  const t = useTranslations('AdminCms');
 
  const router = useRouter();


  const [type, setType] = useState<string>(page.type === PageTypes.PAGE ? 'PAGE' : 'REPOSITORY');
  const [updating, setUpdating] = useState(false);

  return (
    <>
      <div>        
        <Button
          primary
          label={t('category.create_category')}
          onClick={() => void router.push(`${id}/categories/create`)}
        />
        
      </div>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <h1 className='mb-10'>{page.title}</h1>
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
      },
      categories: {
        include: {
          translations: {
            include: {
              lang: true
            }
          }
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
