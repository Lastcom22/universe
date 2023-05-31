/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Widgets from '@/components/widgets';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { Chip } from '@mui/material';
import {
  Language,
  Page,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageRepositoryItemCategory,
  PageRepositoryItemType,
  PageToWidget,
  RepositoryCategoryToTranslation,
  Widget
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState, type ReactElement } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';

type RepositoryItemFull = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  categories: PageRepositoryItemCategory[];
};
type PageCategory = PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };

type FullPage = Page & {
  widgets: (PageToWidget & { widget: Widget })[];
  repositoryItems: RepositoryItemFull[];
  categories: PageCategory[];
};

const RepositoryItemView = ({ slug, item, categories }: { slug: string; item: RepositoryItemFull; categories: PageCategory[] }) => {
  const getLocalized = useLocalizeOrDefault();
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'short' });
  const translation = getLocalized<PageItemToTranslation & { lang: Language }>(item);

  return (
    <Link href={`/${slug}/${item.id}`}>
      <div className="relative h-72 rounded bg-white hover:shadow-lg">
        {item.image && <Image width={270} height={0} src={item.image} alt={translation.title} className="object-contain" />}
        <div className="z-2 absolute top-2 left-2 h-7 w-7 rounded-full bg-white py-1 px-1.5">
          {item.type === PageRepositoryItemType.LINK && <FontAwesomeIcon icon={faLink} size="xs" className="m-auto" />}
          {item.type === PageRepositoryItemType.ATTACHMENT && <FontAwesomeIcon icon={faLink} size="xs" className="m-auto" />}
        </div>
        <div className="p-3">
          <h3>{'title'}</h3>
          <p className="h-10">{'body'}</p>
          <p className="text-right text-xs">{formatter.format(item.createdAt)}</p>
        </div>
        <div>
          {item.categories.map((ct) => (
            <Chip
              key={ct.categoryId}
              label={
                getLocalized<RepositoryCategoryToTranslation & { lang: Language }>(categories.find((c) => c.id === ct.categoryId)!).title
              }
            />
          ))}
        </div>
      </div>
    </Link>
  );
};

const RepositoryView = ({
  slug,
  repositoryItems,
  categories
}: {
  slug: string;
  repositoryItems: RepositoryItemFull[];
  categories: PageCategory[];
}) => {
  return (
    <div className="flex gap-5">
      {repositoryItems.map((item) => (
        <RepositoryItemView item={item} slug={slug} key={item.id} categories={categories} />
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
      <div className="w-full">
        <BreadcrumbsIdea />
      </div>
      <div>
        <h1 className="mb-10">{page.title}</h1>
        <h2 className="mb-10">{t('categories')}</h2>
        <ul className="flex gap-10">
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
      </div>
      <Widgets slug={slug} />
      <div className="">
        {page.type === 'REPOSITORY' && <RepositoryView slug={slug} repositoryItems={items} categories={page.categories} />}
        {page.type === 'PAGE' && <Widgets slug={slug} />}
      </div>
    </div>
  );
};

export default CmsPage;

CmsPage.messages = [...Layout.messages];
CmsPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsPage.messages);
  const { slug } = context.query;

  const page = await prisma.page.findFirstOrThrow({
    where: {
      path: slug as string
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
        })
      }
    }
  };
}
