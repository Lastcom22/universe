/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Directory, Language, Page, Widget, pageToLanguage } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import Admin from '../../';
import SimplePageEdit, { type WidgetType } from '@/components/ui-component/Admin/CMS/SimplePageEdit';
import RepositoryPageEdit, { type Repository } from '@/components/ui-component/Admin/CMS/RepositoryPageEdit';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import CollectionPageEdit, { type ItemCollection } from '@/components/ui-component/Admin/CMS/PageCollection';
import DirectoryPageEdit from '@/components/ui-component/Admin/CMS/PageDirectory';
import SimpleHtmlPageEdit, { type FullRepositoryCategory } from '@/components/ui-component/Admin/CMS/PageSimpleHtml';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type EdgeConfig } from '@/types/edge_config';

const EditPage = ({
  id,
  page,
  languages,
  widgets
}: {
  id: string;
  page: Page & {
    widgets: WidgetType[];
    pageInfo: (pageToLanguage & { language: Language })[];
    directory: (Directory & { directoryPage: Page & { pageInfo: (pageToLanguage & { language: Language })[] } })[];
  } & Repository &
    ItemCollection & { categories: FullRepositoryCategory[] };
  languages: Language[];
  widgets: Widget[];
}) => {
  const translate = useLocalizeOrDefault();

  const translated = translate<pageToLanguage & { language: Language }>(page);
  return (
    <>
      <div className="h-full min-h-fit w-full rounded bg-white p-5">
        <h1 className="mb-10">{translated?.name ?? page.title}</h1>
        {page.type === 'PAGE' && <SimplePageEdit page={page} id={id} widgets={widgets} languages={languages} />}
        {page.type === 'REPOSITORY' && <RepositoryPageEdit page={page} id={id} languages={languages} />}
        {page.type === 'COLLECTION' && <CollectionPageEdit page={page} id={id} languages={languages} />}
        {page.type === 'DIRECTORY' && <DirectoryPageEdit page={page} />}
        {page.type === 'SIMPLE' && <SimpleHtmlPageEdit page={page} id={id} widgets={widgets} />}
      </div>
    </>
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
