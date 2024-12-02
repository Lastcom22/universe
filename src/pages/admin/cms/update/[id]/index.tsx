import React, { type ReactElement } from 'react';
import { get } from '@vercel/edge-config';
import type { Directory, Language, Page, pageToLanguage } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type EdgeConfig } from '@/types/edge_config';
import PageSimpleForm from '@/components/admin/cms/pages/pageSimple/PageSimpleForm';
import PageCollectionForm from '@/components/admin/cms/pages/pageCollection/PageCollectionForm';
import PageRepositoryForm from '@/components/admin/cms/pages/pageRepository/PageRepositoryForm';
import PageDirectoryForm from '@/components/admin/cms/pages/pageDirectory/PageDirectoryForm';
import type { WidgetType, Repository, Collection, FullRepositoryCategory } from '../../edit/[id]';
import Admin from '../../';

export type IPageFull = Page & {
  widgets: WidgetType[];
  pageInfo: (pageToLanguage & { language: Language })[];
  directory: (Directory & { directoryPage: Page & { pageInfo: (pageToLanguage & { language: Language })[] } })[];
} & Repository &
  Collection & { categories: FullRepositoryCategory[] };

const UpdatePage = ({
  page
}: {
  page: IPageFull
}) => {
  return (
    <>
      {page.type === 'COLLECTION' && <PageCollectionForm mode='edit' page={page} />}
      {page.type === 'DIRECTORY' && <PageDirectoryForm mode='edit' page={page} />}
      {page.type === 'SIMPLE' && <PageSimpleForm mode='edit' page={page} />}
      {page.type === 'REPOSITORY' && <PageRepositoryForm mode='edit' page={page} />}
    </>
  );
};

export default UpdatePage;

UpdatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
UpdatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="updatePage" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, UpdatePage.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const cmsDisabled = setting.cms.innovation_portal_level === 'false';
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

  if (cmsDisabled && (page.type === 'COLLECTION' || page.type === 'DIRECTORY')) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const formattedPage = {
    ...page,
    createdAt: DateTimeFormat(page.createdAt),
    updatedAt: DateTimeFormat(page.updatedAt),
    repositoryItems: page.repositoryItems.map((item) => ({
      ...item,
      createdAt: DateTimeFormat(item.createdAt),
      updatedAt: DateTimeFormat(item.updatedAt),
      attachments: item.attachments.map((at) => ({
        ...at,
        createdAt: DateTimeFormat(at.createdAt),
        updatedAt: DateTimeFormat(at.updatedAt)
      }))
    })),
    PagesCollectionItems: page.PagesCollectionItems.map((item) => ({
      ...item,
      createdAt: DateTimeFormat(item.createdAt),
      updatedAt: DateTimeFormat(item.updatedAt),
      attachments: item.attachments.map((at) => ({
        ...at,
        createdAt: DateTimeFormat(at.createdAt),
        updatedAt: DateTimeFormat(at.updatedAt)
      }))
    })),
    directory: page.directory.map((item) => ({
      ...item,
      directoryPage: {
        ...item.directoryPage,
        createdAt: DateTimeFormat(item.directoryPage.createdAt),
        updatedAt: DateTimeFormat(item.directoryPage.updatedAt)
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
