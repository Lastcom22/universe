import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import type { Directory, Language, Page, PageCollectionItemAttachment, PageItemCollectionToTranslation, PageRepositoryCategory, PageRepositoryItem, PageRepositoryItemAttachment, PageToWidget, PagesCollectionItems, RepositoryCategoryToTranslation, Widget, pageToLanguage } from '@prisma/client';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type EdgeConfig } from '@/types/edge_config';
import PageSimpleView from '@/components/admin/cms/pages/pageSimple/PageSimpleView';
import PageCollectionView from '@/components/admin/cms/pages/pageCollection/PageCollectionView';
import PageRepositoryView from '@/components/admin/cms/pages/pageRepository/PageRepositoryView';
import PageDirectoryView from '@/components/admin/cms/pages/pageDirectory/PageDirectoryView';
import PageDefaultsView from '@/components/admin/cms/pages/pageDefaults/PageDefaultsView';
import Admin from '../../';

export type ItemCollection = (PagesCollectionItems & { attachments: PageCollectionItemAttachment[]; translations: PageItemCollectionToTranslation[] });
type TranslatedCategory = RepositoryCategoryToTranslation & { lang: Language };
export type Collection = Page & { PagesCollectionItems: ItemCollection[] };
export type Repository = Page & { repositoryItems: (PageRepositoryItem & { attachments: PageRepositoryItemAttachment[] })[] };
export type WidgetType = PageToWidget & { widget: Widget };
export type FullRepositoryCategory = PageRepositoryCategory & { translations: TranslatedCategory[] };
export type pageViewFull = Page & {
  widgets: WidgetType[];
  pageInfo: (pageToLanguage & { language: Language })[];
  directory: (Directory & { directoryPage: Page & { pageInfo: (pageToLanguage & { language: Language })[] } })[];
} & Repository &
  Collection & { categories: FullRepositoryCategory[] };

const EditPage = ({
  id,
  page,
  languages,
  widgets
}: {
  id: string;
  page: pageViewFull;
  languages: Language[];
  widgets: Widget[];
}) => {
  const translate = useLocalizeOrDefault();

  const translated = translate<pageToLanguage & { language: Language }>(page);
  return (
    <div className="h-full min-h-fit w-full rounded bg-white p-5">
        <h1 className="mb-10">{translated?.name ?? page.title}</h1>
        {page.type === 'PAGE' && <PageDefaultsView page={page} id={id} widgets={widgets} languages={languages} />}
        {page.type === 'REPOSITORY' && <PageRepositoryView page={page} id={id} />}
        {page.type === 'COLLECTION' && <PageCollectionView page={page} id={id} />}
        {page.type === 'DIRECTORY' && <PageDirectoryView page={page} />}
        {page.type === 'SIMPLE' && <PageSimpleView page={page} id={id} widgets={widgets} />}
      </div>
  );
};

export default EditPage;

EditPage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
EditPage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="pagina" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditPage.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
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
        orderBy: {
          position: 'asc'
        },
        where: {
          active: true
        },
        include: {
          attachments: true,
          translations: true
        }
      },
      widgets: {
        orderBy: {
          position: 'asc'
        },
        include: {
          widget: true
        }
      },
      repositoryItems: {
        orderBy: {
          position: 'asc'
        },
        where: {
          active: true
        },
        include: {
          attachments: true,
          translations: true
        }
      },
      categories: {
        where: {
          active: true
        },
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

  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  if (cmsDisabled && (page.type === 'DIRECTORY' || page.type === 'COLLECTION')) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const widgets = await prisma.widget.findMany();

  const languages = await prisma.language.findMany();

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
    })),
    categories: page.categories.map((cate) => ({
      ...cate,
      createdAt: DateTimeFormat(cate.createdAt),
      updatedAt: DateTimeFormat(cate.updatedAt)
    }))
  };

  return {
    props: {
      messages,
      setting,
      id,
      page: formattedPage,
      widgets,
      languages
    }
  };
}
