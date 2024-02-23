import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Directory, Language, Page, pageToLanguage } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../../';
import { type WidgetType } from '@/components/ui-component/Admin/CMS/SimplePageEdit';
import { type Repository } from '@/components/ui-component/Admin/CMS/RepositoryPageEdit';
import PageSimpleUpdate from '@/components/admin/cms/pageSimple/UpdatePage';
import type { ItemCollection } from '@/components/ui-component/Admin/CMS/PageCollection';
import { type FullRepositoryCategory } from '@/components/ui-component/Admin/CMS/PageSimpleHtml';
import PageCollectionUpdate from '@/components/admin/cms/pageCollection/UpdatePage';
import RepositoryUpdate from '@/components/admin/cms/pageRepository/UpdataPage';
import PageDirectoryUpdate from '@/components/admin/cms/PageDirectory/UpdatePage';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const UpdatePage = ({
  page
}: {
  page: Page & {
    widgets: WidgetType[];
    pageInfo: (pageToLanguage & { language: Language })[];
    directory: (Directory & { directoryPage: Page & { pageInfo: (pageToLanguage & { language: Language })[] } })[];
  } & Repository &
    ItemCollection & { categories: FullRepositoryCategory[] };
}) => {
  return (
    <>
      {page.type === 'COLLECTION' && <PageCollectionUpdate page={page} />}
      {page.type === 'DIRECTORY' && <PageDirectoryUpdate page={page} />}
      {page.type === 'SIMPLE' && <PageSimpleUpdate page={page} />}
      {page.type === 'REPOSITORY' && <RepositoryUpdate page={page} />}
    </>
  );
};

export default UpdatePage;

UpdatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
UpdatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, UpdatePage.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const page = await prisma.page.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      pageInfo: {
        include: {
          language: true
        }
      },
      directory: {
        include: {
          directoryPage: {
            include: {
              pageInfo: true
            }
          }
        }
      },
      PagesCollectionItems: {
        include: {
          attachments: true,
          translations: true
        }
      },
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
    })),
    PagesCollectionItems: page.PagesCollectionItems.map((item) => ({
      ...item,
      createdAt: formatter.format(item.createdAt),
      updatedAt: formatter.format(item.updatedAt),
      attachments: item.attachments.map((at) => ({
        ...at,
        createdAt: formatter.format(at.createdAt),
        updatedAt: formatter.format(at.updatedAt)
      }))
    })),
    directory: page.directory.map((item) => ({
      ...item,
      directoryPage: {
        ...item.directoryPage,
        createdAt: formatter.format(item.directoryPage.createdAt),
        updatedAt: formatter.format(item.directoryPage.updatedAt)
      }
    }))
  };

  return {
    props: {
      messages,
      setting,
      page: formattedPage
    }
  };
}
