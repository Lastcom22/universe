/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Widgets from '@/components/widgets';
import Layout from '@/layout';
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
  tagsItems
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import React, { type ReactElement } from 'react';
import ViewPageCollection from '@/components/ui-component/Admin/CMS/View/PageCollection';
import ViewPageDirectory from '@/components/ui-component/Admin/CMS/View/PageDirectory';
import ViewPageSimple from '@/components/ui-component/Admin/CMS/View/PageSimple';
import RepositoryView from '@/components/ui-component/Admin/CMS/View/PageRepository';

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

const CmsPage = ({ slug, page }: { slug: string; page: FullPage }) => {
  return (
    <div className="w-full">
      <div className="pb-1">
        {page.type === 'REPOSITORY' && <RepositoryView slug={slug} categories={page.categories} page={page} />}
        {page.type === 'PAGE' && <Widgets slug={slug} />}
        {page.type === 'COLLECTION' && <ViewPageCollection page={page} />}
        {page.type === 'DIRECTORY' && <ViewPageDirectory id={page.id} />}
        <div className='bg-white'>
          {page.type === 'SIMPLE' && <ViewPageSimple page={page} slug={slug} />}
        </div>
      </div>
    </div>
  );
};

export default CmsPage;

CmsPage.messages = [...Layout.messages, 'Cms', 'Home','Contest', 'Pagination'];
CmsPage.getLayout = function getLayout(page: ReactElement) {
  const menu = page.props.page.menu;
  return <Layout variant={menu === false ? 'withoutMenu' : 'main'}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsPage.messages);
  const { slug } = context.query;

  const page = await prisma.page.findFirstOrThrow({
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
      PagesCollectionItems: {
        where: {
          active: true
        },
        orderBy: {
          position: 'asc'
        },
        include: {
          attachments: true,
          translations: {
            include: {
              lang: true
            }
          }
        }
      },
      widgets: {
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
          categories: true,
          tags: true,
          translations: {
            include: {
              lang: true
            }
          }
        }
      }
    }
  });

  return {
    props: {
      messages,
      slug,
      page: {
        ...page,
        createdAt: page.createdAt.getTime(),
        updatedAt: page.updatedAt.getTime(),
        categories: page.categories.map((cat) => ({
          ...cat,
          createdAt: cat.createdAt.getTime(),
          updatedAt: cat.updatedAt.getTime()
        })),
        repositoryItems: page.repositoryItems.map((it) => {
          return {
            ...it,
            createdAt: it.createdAt.getTime(),
            updatedAt: it.updatedAt.getTime(),
            attachments: it.attachments.map((at) => {
              return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
            })
          };
        }),
        PagesCollectionItems: page.PagesCollectionItems.map((it) => {
          return {
            ...it,
            createdAt: it.createdAt.getTime(),
            updatedAt: it.updatedAt.getTime(),
            attachments: it.attachments.map((at) => {
              return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
            })
          };
        })
      }
    }
  };
}
