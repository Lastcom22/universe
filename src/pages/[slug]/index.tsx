/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Widgets from '@/components/widgets';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { Chip } from '@mui/material';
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
  Widget
} from '@prisma/client';
import { PageRepositoryItemType } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState, type ReactElement } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faLink, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import ViewPageCollection from '@/components/ui-component/Admin/CMS/View/PageCollection';
import ViewPageDirectory from '@/components/ui-component/Admin/CMS/View/PageDirectory';
import ViewPageSimple from '@/components/ui-component/Admin/CMS/View/PageSimple';

type RepositoryItemFull = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  categories: PageRepositoryItemCategory[];
};
type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};
type PageCategory = PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };

type FullPage = Page & {
  widgets: (PageToWidget & { widget: Widget })[];
  repositoryItems: RepositoryItemFull[];
  pageInfo:pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
  categories: PageCategory[];
};

const RepositoryItemView = ({ slug, item }: { slug: string; item: RepositoryItemFull }) => {
  const getLocalized = useLocalizeOrDefault();
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'short' });
  const translation = getLocalized<PageItemToTranslation & { lang: Language }>(item);

  return (
    <Link href={`/${slug}/${item.id}`}>
      <div className="flex">
        <div className="relative h-96 rounded bg-white hover:shadow-lg">
          <div>
            {item.image && <Image width={270} height={250} src={item.image} alt={''} className="h-40 max-h-screen rounded-t	object-cover" />}
          </div>
          <div className="z-2 10 absolute top-36 right-0 h-9 w-7 rounded-tl-md bg-white py-0 px-2">
            {item.type === PageRepositoryItemType.LINK && <FontAwesomeIcon icon={faLink as IconProp} size="xs" className="" />}
            {item.type === PageRepositoryItemType.ATTACHMENT && <FontAwesomeIcon icon={faFilePdf as IconProp} size="xs" className="" />}
          </div>
          <div className="relative py-4 px-3">
            <h3 className="h-8">{translation.title}</h3>
            <HTMLEllipsis unsafeHTML={translation.body} maxLine={2} ellipsis="..." basedOn="letters" className="mt-6 pt-10 text-sm" />
            <p className="absolute right-2 top-48 text-right text-xs">{formatter.format(item.createdAt)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

const RepositoryView = ({ slug, repositoryItems }: { slug: string; repositoryItems: RepositoryItemFull[]; categories: PageCategory[] }) => {
  return (
    <div className="grid w-full grid-cols-4 gap-4">
      {repositoryItems.map((item) => (
        <RepositoryItemView item={item} slug={slug} key={item.id} />
      ))}
    </div>
  );
};

const CmsPage = ({ slug, page }: { slug: string; page: FullPage }) => {
  const t = useTranslations('');

  const localize = useLocalizeOrDefault();
  const [items, setItems] = useState<RepositoryItemFull[]>(page.repositoryItems);
  const [filters, setFilters] = useState<string[]>([]);

  const filterByCategory = (catId: string, action: 'ADD' | 'DEL' = 'ADD') => {
    let newFilters = filters;
    if (action === 'DEL') {
      newFilters = filters.filter((c) => c !== catId);
    } else {
      newFilters = [...filters, catId];
    }
    setItems(
      newFilters.length
        ? page.repositoryItems.filter((ri) => ri.categories.filter((c) => newFilters.includes(c.categoryId)).length > 0)
        : page.repositoryItems
    );

    setFilters(() => newFilters);
  };

  return (
    <div className="w-full">
      <div className="w-1/3">
        {page.categories.length > 0 && (
          <>
            <h2 className="mb-6 border-b-2 pb-3">{t('categories')}</h2>
            <ul className="mb-10 flex gap-10">
              {page.categories.map((cat) => {
                const filtered = filters.includes(cat.id);
                return (
                  <li key={cat.id} onClick={() => filterByCategory(cat.id, filtered ? 'DEL' : 'ADD')}>
                    <Chip
                      clickable
                      label={localize<RepositoryCategoryToTranslation & { lang: Language }>(cat).title}
                      color={filtered ? 'primary' : 'default'}
                    />
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      <div className="bg-white shadow-md pb-1">
        {page.type === 'REPOSITORY' && <RepositoryView slug={slug} repositoryItems={items} categories={page.categories} />}
        {page.type === 'PAGE' && <Widgets slug={slug} />}
        {page.type === 'COLLECTION' && <ViewPageCollection page={page} />}
        {page.type === 'DIRECTORY' && <ViewPageDirectory id={page.id} />}
        {page.type === 'SIMPLE' && <ViewPageSimple page={page} slug={slug}/>}
      </div>
    </div>
  );
};

export default CmsPage;

CmsPage.messages = [...Layout.messages, 'Cms', 'Home'];
CmsPage.getLayout = function getLayout(page: ReactElement) {
  const menu = page.props.page.menu;
  return <Layout variant={menu ? 'main': 'withoutMenu'}>{page}</Layout>;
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
          language: true,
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
        include: {
          attachments: true,
          categories: true,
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
