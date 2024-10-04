/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type {
  Language,
  PageCollectionItemAttachment,
  PageItemCollectionToTranslation,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageRepositoryItemCategory,
  PagesCollectionItems,
  RepositoryCategoryToTranslation
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { lazy, type ReactElement } from 'react';
import { env } from '@/env.mjs';
import { useTranslations } from 'next-intl';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { LAYOUT } from '@/constants';

export type FullRepositoryItem = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  categories: PageRepositoryItemCategory & {
    category: PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };
  };
};

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

const ViewArticleItem = lazy(() => import('@/components/ItemPage/ViewArticle'));
const ViewLinkItem = lazy(() => import('@/components/ItemPage/ViewLinkItem'));
const ViewFileItem = lazy(() => import('@/components/ItemPage/ViewFileItem'));
const ViewVideoItem = lazy(() => import('@/components/ItemPage/ViewVideo'));

const CmsViewItem = ({
  repositoryItem,
  bucketName
}: {
  repositoryItem: FullRepositoryItem | CollectionItemFull;
  slug: string;
  item: string;
  bucketName: string;
}) => {
  const t = useTranslations();
  return (
    <>
      {repositoryItem.type === 'ARTICLE' && <ViewArticleItem t={t} repositoryItem={repositoryItem as CollectionItemFull} />}
      {repositoryItem.type === 'LINK' && <ViewLinkItem repositoryItem={repositoryItem as FullRepositoryItem} />}
      {repositoryItem.type === 'ATTACHMENT' && <ViewFileItem bucketName={bucketName} repositoryItem={repositoryItem} />}
      {repositoryItem.type === 'VIDEO' && <ViewVideoItem t={t} repositoryItem={repositoryItem as CollectionItemFull} />}
    </>
  );
};

export default CmsViewItem;

CmsViewItem.messages = ['Cms', 'Breadcrumbs', 'FormatRelativeDate', ...Layout.messages];
CmsViewItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.pages}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsViewItem.messages);
  const { slug, item } = context.query;
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const repositoriesWithoutAPageInBetween = setting.cms.repository_intermediate_page === 'false';

  const repositoryItem = await prisma.pageRepositoryItem.findUnique({
    where: {
      id: item as string
    },
    include: {
      attachments: true,
      translations: {
        include: {
          lang: true
        }
      },
      categories: {
        include: {
          category: {
            include: {
              translations: {
                include: {
                  lang: true
                }
              }
            }
          }
        }
      }
    }
  });

  if (!repositoryItem) {
    const ItemCollection = await prisma.pagesCollectionItems.findUnique({
      where: {
        id: item as string
      },
      include: {
        attachments: true,
        translations: {
          include: {
            lang: true
          }
        }
      }
    });

    if (!ItemCollection) {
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
        item,
        bucketName: env.GCS_BUCKET_NAME,
        repositoryItem: {
          ...ItemCollection,
          createdAt: ItemCollection.createdAt.getTime(),
          updatedAt: ItemCollection.updatedAt.getTime(),
          attachments: ItemCollection.attachments.map((at) => {
            return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
          })
        }
      }
    };
  }

  if (repositoriesWithoutAPageInBetween) {
    return {
      redirect: {
        permanent: false,
        destination: repositoryItem.attachments[0]?.path
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      slug,
      item,
      bucketName: env.GCS_BUCKET_NAME,
      repositoryItem: {
        ...repositoryItem,
        categories: repositoryItem.categories.map((ca) => ({
          ...ca,
          category: {
            ...ca.category,
            createdAt: ca.category.createdAt.getTime(),
            updatedAt: ca.category.updatedAt.getTime()
          }
        })),
        createdAt: repositoryItem.createdAt.getTime(),
        updatedAt: repositoryItem.updatedAt.getTime(),
        attachments: repositoryItem.attachments.map((at) => {
          return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
        })
      }
    }
  };
}
