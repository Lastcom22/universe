/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prefer-const */
import { Chip, Divider, FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from '@mui/material';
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
  Prisma,
  RepositoryCategoryToTranslation,
  Widget,
  pageToLanguage,
  tagsItems
} from '@prisma/client';
import Image from 'next/image';
import Pagination from '@/components/ui-component/Pagination';
import RepositoryItemView from './cards/Repository/CardItems';
import parse from 'html-react-parser';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { useTranslations } from 'next-intl';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import { useRouter } from 'next/router';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import EditIcon from '@mui/icons-material/Edit';
import Paper from '@mui/material/Paper';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import InputBase from '@mui/material/InputBase';
import React, { useEffect, useState } from 'react';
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

type ItemsWhereInput = Prisma.PageRepositoryItemWhereInput;
type SortItems = Prisma.PageRepositoryItemOrderByWithRelationInput;

type Filter = {
  AND: {
    tags?: {
      some: {
        id: {
          in: string[];
        };
      };
    };
    categories?: {
      some?: {
        categoryId: {
          in: string[];
        };
      };
    };
    type?: 'ATTACHMENT' | 'LINK';

    translations?: {
      some: {
        OR?: {
          title?: { contains?: string; mode: 'insensitive' };
          body?: { contains?: string; mode: 'insensitive' };
        }[];
      };
    };
  }[];
};

const RepositoryView = ({
  slug,
  page,
  getLanguageId,
  checkPermission
}: { slug: string; categories: PageCategory[]; page: FullPage } & WithLanguageProps & WithPermissionProps) => {
  const t = useTranslations('Cms');
  const languageId = getLanguageId();
  const router = useRouter();
  const isAllowed = checkPermission('create_page');

  const localize = useLocalizeOrDefault();
  const [Categoryfilters, setCategoryFilters] = useState<string[]>([]);

  const [filters, setFilters] = useState<ItemsWhereInput>({ AND: [] });
  const [sort, setSort] = useState<SortItems>({ position: 'asc' });

  const [BySort, setBysort] = useState('');

  const [filtersType, setFiltersType] = useState<string>('');

  const [filtersTags, setFiltersTags] = useState<string[]>([]);

  const [filtersSearch, setFiltersSearch] = useState<string>('');

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const { data: tagData, isLoading } = api.pages.getByPageTags.useQuery({ PageId: page.id });

  const elementsPerPage = 15;
  const { data: itemsData } = api.pages.getItemsRepository.useQuery({
    idPage: page.id,
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filters: filters as Filter,
    sort
  });

  const viewing = elementsPerPage * (currentPage + 1);

  const totalItems = itemsData?.length ?? 0;

  const filterByCategory = (catId: string, action: 'ADD' | 'DEL' = 'ADD') => {
    let newFilters = Categoryfilters;
    if (action === 'DEL') {
      newFilters = Categoryfilters.filter((c) => c !== catId);
    } else {
      newFilters = [...Categoryfilters, catId];
    }

    setCategoryFilters(() => newFilters);
  };

  const filterByTags = (tagId: string, action: 'ADD' | 'DEL' = 'ADD') => {
    let newFilters = filtersTags;
    if (action === 'DEL') {
      newFilters = filtersTags.filter((c) => c !== tagId);
    } else {
      newFilters = [...filtersTags, tagId];
    }
    setFiltersTags(() => newFilters);
  };

  useEffect(() => {
    let cumulativeFilter: any = { AND: [] };
    if (Categoryfilters.length > 0) {
      cumulativeFilter.AND.push({ categories: { some: { categoryId: { in: Categoryfilters } } } });
    }
    if (filtersTags.length > 0) {
      cumulativeFilter.AND.push({ tags: { some: { id: { in: filtersTags } } } });
    }
    if (filtersType) {
      cumulativeFilter.AND.push({ type: filtersType });
    }
    if (filtersSearch) {
      cumulativeFilter.AND.push({
        translations: {
          some: {
            OR: [
              { title: { contains: filtersSearch, mode: 'insensitive' as const } },
              { body: { contains: filtersSearch, mode: 'insensitive' as const } }
            ]
          }
        }
      });
    }

    setFilters(cumulativeFilter);
  }, [Categoryfilters, filtersTags, filtersType, filtersSearch]);

  const handleChange = (event: SelectChangeEvent) => {
    setBysort(event.target.value as string);

    if ((event.target.value as string) === 'ancient') {
      setSort({ createdAt: 'desc' });
    } else if ((event.target.value as string) === 'recent') {
      setSort({ createdAt: 'asc' });
    } else {
      setSort({ position: 'asc' });
    }
  };

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  return (
    <>
      <div className="p-4">
        {isAllowed && (
          <div className="mb-3 flex w-full justify-end">
            <IconButton
              className="h-9 w-9 rounded-full text-secondary shadow-md"
              aria-label="delete"
              size="small"
              onClick={() => router.push(`admin/cms/update/${page.id ?? ''}`).catch((err) => console.log(err))}
            >
              <EditIcon fontSize="inherit" />
            </IconButton>
          </div>
        )}
        <h2 className="mb-4 text-2xl"> {parse(info?.name ?? '')}</h2>
        <Divider className="my-6" />
        {page.image && (
          <Image
            src={page.image || '/assets/images/cms_page_default.png'}
            width={1280}
            height={350}
            alt="Descripción de la imagen"
            className="mx-auto my-auto h-96 object-contain"
          />
        )}

        <div className="my-5 text-center">{parse(info?.description ?? '')}</div>
      </div>
      <div className="flex flex-col lg:flex-row">
        {isLoading ? (
          <div className="w-full">
            <Box sx={{ display: 'flex', justifyContent: 'center', justifyItems: 'center' }}>
              <CircularProgress />
            </Box>
          </div>
        ) : (
          <div className="w-full">
            <div className="m-2 grid w-full grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-3">
              {itemsData?.map((item) => (
                <RepositoryItemView item={item} slug={slug} key={item.id} />
              ))}
            </div>
          </div>
        )}
        <div className="ml-7 flex sm:w-1/3">
          <div className="w-full">
            <div>
              <h3 className="mb-2 border-b-2 pb-3">{t('sort')}</h3>
              <FormControl fullWidth className="mb-6" variant="filled">
                <InputLabel id="demo-simple-select-label">Sort</InputLabel>
                <Select
                  className="bg-white"
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={BySort}
                  label="Age"
                  onChange={handleChange}
                >
                  <MenuItem value={'position'}>{t('sortRelevance')}</MenuItem>
                  <MenuItem value={'recent'}>{t('sortRecent')}</MenuItem>
                  <MenuItem value={'ancient'}>{t('sortOldest')}</MenuItem>
                </Select>
              </FormControl>
            </div>
            <div>
              <h3 className="mb-2 border-b-2 pb-3">{t('search')}</h3>
              <Paper className="mb-6" component="form" sx={{ p: '2px 4px', display: 'flex', alignItems: 'center' }}>
                <InputBase
                  sx={{ ml: 1, flex: 1 }}
                  placeholder={t('searchPlaceh')}
                  onChange={(e) => setFiltersSearch(e.target.value as string)}
                  inputProps={{ 'aria-label': t('searchPlaceh') }}
                />
                <IconButton type="button" sx={{ p: '10px' }} aria-label="search">
                  <SearchIcon />
                </IconButton>
              </Paper>
            </div>
            <div>
              <h3 className="mb-6 border-b-2 pb-3">{t('FilterType')}</h3>
              <ul className="mb-10 flex gap-2">
                <li onClick={() => (filtersType === 'ATTACHMENT' ? setFiltersType('') : setFiltersType('ATTACHMENT'))}>
                  <Chip
                    clickable
                    label={t('ATTACHMENT')}
                    className={`rounded-none border border-solid border-black text-xs ${filtersType === 'ATTACHMENT' ? '' : 'bg-white'}`}
                  />
                </li>
                <li onClick={() => (filtersType === 'LINK' ? setFiltersType('') : setFiltersType('LINK'))}>
                  <Chip
                    clickable
                    label={t('LINK')}
                    className={`rounded-none border border-solid border-black text-xs ${filtersType === 'LINK' ? '' : 'bg-white'}`}
                  />
                </li>
              </ul>
            </div>
            {page.categories.length > 0 && (
              <>
                <h3 className="mb-6 border-b-2 pb-3">{t('FilterCategory')}</h3>
                <ul className="mb-10 flex flex-wrap gap-2">
                  {page.categories.map((cat) => {
                    const filtered = Categoryfilters.includes(cat.id);
                    return (
                      <li key={cat.id} onClick={() => filterByCategory(cat.id, filtered ? 'DEL' : 'ADD')}>
                        <Chip
                          clickable
                          label={localize<RepositoryCategoryToTranslation & { lang: Language }>(cat).title}
                          className={`rounded-none border border-solid border-black text-xs ${filtered ? '' : 'bg-white'}`}
                        />
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <div>
              <h2 className="mb-6 border-b-2 pb-3">{t('FilterTags')}</h2>
              <ul className="mb-10 flex flex-wrap gap-2">
                {tagData?.map((tag) => {
                  const filtered = filtersTags.includes(tag.id);
                  return (
                    <li key={tag.id} onClick={() => filterByTags(tag.id, filtered ? 'DEL' : 'ADD')}>
                      <Chip
                        clickable
                        label={tag.name}
                        className={`rounded-none border border-solid border-black text-xs ${filtered ? '' : 'bg-white'}`}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <Pagination
        viewing={viewing > totalItems ? totalItems : viewing}
        total={totalItems}
        elementsPerPage={elementsPerPage}
        currentPage={currentPage}
        isFirst={currentPage === 0}
        isLast={(currentPage + 1) * elementsPerPage >= totalItems}
        goToPage={(pageNum: number) => () => {
          router.query.page = pageNum.toString();
          void router.push(router);
          setCurrentPage(pageNum);
        }}
        prevPage={() =>
          setCurrentPage((prev) => {
            const tmp = prev - 1;
            const page = tmp < 0 ? 0 : tmp;
            router.query.page = page.toString();
            void router.push(router);
            return page;
          })
        }
        nextPage={() =>
          setCurrentPage((prev) => {
            const tmp = prev + 1;
            const page = tmp * elementsPerPage > totalItems ? totalItems / elementsPerPage - 1 : tmp;
            router.query.page = page.toString();
            void router.push(router);
            return page;
          })
        }
        firstPage={() => {
          router.query.page = '0';
          void router.push(router);
          setCurrentPage(0);
        }}
        lastPage={() => {
          const page = Math.ceil(totalItems / elementsPerPage) - 1;
          router.query.page = page.toString();
          void router.push(router);
          setCurrentPage(page);
        }}
      />
    </>
  );
};

export default withPermission(withLanguage(RepositoryView));
