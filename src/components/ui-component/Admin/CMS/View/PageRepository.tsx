import { Chip, Divider } from '@mui/material';
import type {
  Language,
  Page,
  PageCollectionItemAttachment,
  PageItemCollectionToTranslation,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageRepositoryItemCategory,
  PageToWidget,
  PagesCollectionItems,
  RepositoryCategoryToTranslation,
  Widget,
  pageToLanguage,
  tagsItems
} from '@prisma/client';
import Image from 'next/image';
import RepositoryItemView from './cards/Repository/CardItems';
import parse from 'html-react-parser';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { api } from '@/utils/api';

type RepositoryItemFull = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  tags: tagsItems[];
  translations: (PageItemToTranslation & { lang: Language })[];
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

const RepositoryView = ({ slug, page }: { slug: string; categories: PageCategory[]; page: FullPage }) => {
  const t = useTranslations('Cms');

  const localize = useLocalizeOrDefault();
  const [items, setItems] = useState<RepositoryItemFull[]>(page.repositoryItems);
  const [filters, setFilters] = useState<string[]>([]);
  const [filtersTags, setFiltersTags] = useState<string[]>([]);

  const { data: tagData } = api.pages.getByPageTags.useQuery({PageId: page.id});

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

  const filterByTags = (tagId: string, action: 'ADD' | 'DEL' = 'ADD') => {
    let newFilters = filtersTags;
    if (action === 'DEL') {
      newFilters = filtersTags.filter((c) => c !== tagId);
    } else {
      newFilters = [...filtersTags, tagId];
    }
    setItems(
      newFilters.length
        ? page.repositoryItems.filter((ri) => ri.tags.filter((c) => newFilters.includes(c.id)).length > 0)
        : page.repositoryItems
    );

    setFiltersTags(() => newFilters);
  };



  const info = page.pageInfo[0];
  return (
    <>
      <div className=" p-4">
        <h2 className="mb-4 text-2xl"> {parse(info?.name ?? '')}</h2>
        <Divider className="my-6" />
        <Image
          src={page.image ?? ''}
          width={1280}
          height={350}
          alt="Descripción de la imagen"
          className="mx-auto my-auto h-96 object-contain"
        />
        <div className="my-5 text-center">{parse(info?.description ?? '')}</div>
      </div>

      <div className="flex lg:flex-row flex-col">
        <div className="w-full md:w-1/1">
          <div className="grid w-full lg:grid-cols-3 lg:gap-3 grid-cols-1 gap-5 m-2">
            {items.map((item) => (
              <RepositoryItemView item={item} slug={slug} key={item.id} />
            ))}
          </div>
        </div>
        <div className="flex ml-7 md:w-1/3">
          <div className="w-full">
            {page.categories.length > 0 && (
              <>
                <h2 className="mb-6 border-b-2 pb-3">{t('FilterCategory')}</h2>
                <ul className="mb-10 flex gap-2">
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
                <h2 className="mb-6 border-b-2 pb-3">{t('FilterTags')}</h2>
                <ul className="mb-10 flex gap-2">
                  {tagData?.map((tag) => {
                    const filtered = filters.includes(tag.id);
                    return (
                      <li key={tag.id} onClick={() => filterByTags(tag.id, filtered ? 'DEL' : 'ADD')}>
                        <Chip
                          clickable
                          label={tag.name}
                          color={filtered ? 'primary' : 'default'}
                        />
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default RepositoryView;
