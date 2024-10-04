import React, { useState } from 'react';
import parse from 'html-react-parser';
import type {
  Language,
  Page,
  PageItemCollectionToTranslation,
  PagesCollectionItems,
  PageCollectionItemAttachment,
  pageToLanguage,
  Prisma
} from '@prisma/client';
import Image from 'next/image';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import ViewItemArchive from './cards/archive';
import ViewItemLink from './cards/Link';
import SearchIcon from '@mui/icons-material/Search';
import ViewItemArticle from './cards/Article';
import ViewItemModal from './cards/Modal';
import ViewItemVideo from './cards/Video';
import { Box, CircularProgress, Divider, IconButton, InputBase, Paper } from '@mui/material';
import Pagination from '@/components/ui-component/Pagination';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

type FullPage = Page & {
  pageInfo: pageToLanguage[];
  PagesCollectionItems: CollectionItemFull[];
};

type ItemsWhereInput = Prisma.PagesCollectionItemsWhereInput;

type Filter = {
  AND: {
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

const ViewPageCollection = ({
  page,
  bucketName,
  settings,
  getLanguageId
}: { page: FullPage; bucketName: string; settings: EdgeConfig } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const router = useRouter();

  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hackia' || env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
  const [filters, setFilters] = useState<ItemsWhereInput>({ AND: [] });

  const elementsPerPage = parseInt(settings.listings.contents_per_cms_page) ?? 15;

  const { data: itemsData, isLoading } = api.pages.getItemsCollections.useQuery({
    idPage: page.id,
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filters: filters as Filter
  });

  const [items, totalItems] = isLoading ? [[], 0] : itemsData ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const info = page.pageInfo.find((x) => x.languageId === languageId) ?? page.pageInfo[0];

  return (
    <div>
      <div className=" p-4">
        <h2 className={`mb-4 flex items-center justify-center text-2xl ${isRepsol ? 'text-[#ff6200]' : 'text-secondary'} quill-content`}>
          {' '}
          {parse(info?.name ?? '')}
        </h2>
        <Divider className="my-6" />
        {page.image && (
          <Image
            src={page.image}
            width={1280}
            height={350}
            alt="Descripción de la imagen"
            className="mx-auto my-auto h-96 object-contain"
          />
        )}
        <div className="quill-content my-5 text-center">{parse(info?.description ?? '')}</div>
      </div>
      <div className="flex justify-end">
        <Paper className="mb-6" component="form" sx={{ p: '2px 4px', display: 'flex', alignItems: 'center' }}>
          <InputBase
            sx={{ ml: 1, flex: 1 }}
            placeholder={'search'}
            onChange={(e) =>
              setFilters({
                AND: [
                  {
                    translations: {
                      some: {
                        OR: [
                          { title: { contains: e.target.value, mode: 'insensitive' as const } },
                          { body: { contains: e.target.value, mode: 'insensitive' as const } }
                        ]
                      }
                    }
                  }
                ]
              })
            }
            inputProps={{ 'aria-label': 'text test' }}
          />
          <IconButton type="button" sx={{ p: '10px' }} aria-label="search">
            <SearchIcon />
          </IconButton>
        </Paper>
      </div>
      {isLoading ? (
        <div className="w-full">
          <Box sx={{ display: 'flex', justifyContent: 'center', justifyItems: 'center' }}>
            <CircularProgress />
          </Box>
        </div>
      ) : (
        <div className="m-0">
          <div className="flex flex-1 flex-wrap">
            {items.map((item) => (
              <div key={item.id} className="w-full p-2 sm:w-1/4">
                {item.type === 'ARCHIVE' ? (
                  <ViewItemArchive page={item} languageId={languageId} bucketName={bucketName} />
                ) : item.type === 'LINK' ? (
                  <ViewItemLink page={item} languageId={languageId} />
                ) : item.type === 'ARTICLE' ? (
                  <ViewItemArticle page={item} languageId={languageId} slug={page.path ?? ''} />
                ) : item.type === 'MODAL' ? (
                  <ViewItemModal isRepsol={isRepsol} page={item} languageId={languageId} />
                ) : item.type === 'VIDEO' ? (
                  <ViewItemVideo page={item} languageId={languageId} slug={page.path ?? ''} />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}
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
    </div>
  );
};

export default withLanguage(ViewPageCollection);
