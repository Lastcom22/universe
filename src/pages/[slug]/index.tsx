/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Widgets from '@/components/widgets';
import Layout from '@/layout';
import { env } from '@/env.mjs';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type {
  Language,
  Page,
  PageItemToTranslation,
  PageItemCollectionToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  pageToLanguage,
  PagesCollectionItems,
  PageRepositoryItemAttachment,
  PageCollectionItemAttachment,
  PageRepositoryItemCategory,
  PageToWidget,
  RepositoryCategoryToTranslation,
  Widget,
  tagsItems,
  PageTypes
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import ViewPageCollection from '@/components/ui-component/Admin/CMS/View/PageCollection';
import ViewPageDirectory from '@/components/ui-component/Admin/CMS/View/PageDirectory';
import ViewPageSimple from '@/components/ui-component/Admin/CMS/View/PageSimple';
import EditIcon from '@mui/icons-material/Edit';
import { IconButton } from '@mui/material';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import RepositoryView from '@/components/ui-component/Admin/CMS/View/PageRepository';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { GUARDS, LAYOUT } from '@/constants';

export type RepositoryItemFull = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  tags: tagsItems[];
  categories: PageRepositoryItemCategory[];
};
type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};
type PageCategory = PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };

export type FullPage = Page & {
  widgets: (PageToWidget & { widget: Widget })[];
  repositoryItems: RepositoryItemFull[];
  pageInfo: pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
  categories: PageCategory[];
};

const CmsPage = ({
  slug,
  page,
  setting,
  bucketName,
  checkPermission
}: { slug: string; page: FullPage; setting: EdgeConfig; bucketName: string } & WithPermissionProps) => {
  const isAllowed = checkPermission('create_page');
  const outBackground = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hackia' || env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

  const handleOpenNewWindow = () => {
    const pageId = page.id ?? '';
    const newWindow = window.open(`/admin/cms/${slug === 'ideation' ? 'edit' : 'update'}/${pageId}`, '_blank', 'noopener');
    if (newWindow) {
      newWindow.opener = null;
    }
  };

  return (
    <div className="w-full" style={{ position: 'relative' }}>
      {isAllowed && (
        <div className="fixed top-40 z-30 sm:right-32">
          <IconButton
            className="h-9 w-9 rounded-full bg-white text-secondary shadow-lg hover:bg-secondary hover:text-white"
            aria-label="edit"
            size="small"
            onClick={handleOpenNewWindow}
          >
            <EditIcon fontSize="inherit" />
          </IconButton>
        </div>
      )}
      <div className="pb-1">
        {page.type === 'REPOSITORY' && (
          <RepositoryView slug={slug} bucketName={bucketName} categories={page.categories} page={page} settings={setting} />
        )}
        {page.type === 'PAGE' && <Widgets slug={slug} settings={setting} />}
        {page.type === 'COLLECTION' && <ViewPageCollection page={page} bucketName={bucketName} settings={setting} />}
        {page.type === 'DIRECTORY' && <ViewPageDirectory id={page.id} bucketName={bucketName} settings={setting} />}
        <div className={`${outBackground ? '' : 'bg-white'}`}>
          {page.type === 'SIMPLE' && <ViewPageSimple outBackground={outBackground} page={page} slug={slug} settings={setting} />}
        </div>
      </div>
    </div>
  );
};

const appPage = ({ slug, page, setting, bucketName }: { slug: string; page: FullPage; setting: EdgeConfig; bucketName: string }) => {
  const CmspagePermission = withPermission(CmsPage);

  return <CmspagePermission page={page} slug={slug} bucketName={bucketName} setting={setting} />;
};

export default appPage;

appPage.messages = [...Layout.messages, 'Cms', 'Home', 'Contest', 'IdeaComponent', 'Pagination', 'ListUser'];
appPage.getLayout = function getLayout(page: ReactElement) {
  // Determine the layout variant based on the presence of a menu
  const variant = page.props.page.menu === false ? LAYOUT.pages : LAYOUT.pageWithMenu;
  const pageType = page.props.page.type as PageTypes;
  const pageFullWidth = page.props.page.email as boolean;

  // Determine the guard based on the page type
  const guardMapping: Record<PageTypes, string> = {
    COLLECTION: GUARDS.PAGES,
    DIRECTORY: GUARDS.PAGES,
    SIMPLE: GUARDS.SimplePage,
    REPOSITORY: GUARDS.REPOSITORIES,
    PAGE: ''
  };

  const guard = guardMapping[pageType] || GUARDS.AUTH;

  return (
    <Layout variant={variant} fullWidth={pageFullWidth} guard={guard}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, appPage.messages);
  const { slug } = context.query;

  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  const page = await prisma.page.findFirst({
    where: {
      path: slug as string,
      active: true
    },
    include: {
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
      },
      pageInfo: {
        include: {
          language: true
        }
      },
      widgets: {
        include: {
          widget: true
        }
      }
    }
  });

  if (!page) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      slug,
      bucketName: env.GCS_BUCKET_NAME,
      page: {
        ...page,
        createdAt: page.createdAt.getTime(),
        updatedAt: page.updatedAt.getTime(),
        categories: page.categories.map((cat) => ({
          ...cat,
          createdAt: cat.createdAt.getTime(),
          updatedAt: cat.updatedAt.getTime()
        }))
      }
    }
  };
}
