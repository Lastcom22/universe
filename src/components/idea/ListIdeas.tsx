import { useState } from 'react';
import { api } from '@/utils/api';
import SearchIdea from '@/components/ui-component/SearcherIdea/SearchIdea';
import { useRouter } from 'next/router';
import type { IdeaType, Prisma } from '@prisma/client';
import Pagination from '@/components/ui-component/Pagination';
import React from 'react';
import { type EdgeConfig } from '@/types/edge_config';
import { type contentFilter } from '@/pages/ideas';

type IdeaWhereInput = Prisma.IdeaWhereInput;
type IdeaOrderByWithRelationInput = Prisma.IdeaOrderByWithRelationInput;

export type FilterType = {
  AND: {
    OR?: {
      title?: { contains?: string; mode: 'insensitive' };
      description?: { contains?: string; mode: 'insensitive' };
    }[];
    statusId?: {
      in: string[];
    };
    languageId?: {
      in: string[];
    };
    createdAt?: {
      gte?: string;
      lte?: string;
    };
    tagId?: {
      in: string[];
    };
    type?: {
      in: IdeaType[];
    };
    categoryId?: {
      in: string[];
    };
    featured?: boolean;
    tags?: {
      some?: {
        id?: {
          in: string[];
        };
      };
    };
    createdBy?: {
      details: {
        cities: {
          id?: {
            in: string[];
          };
          countryId: {
            in: string[];
          };
        };
      };
    };
    ideaToContest?: {
      some: {
        isWinner?: boolean;
        contestId?: {
          in: string[];
        };
      };
    };
  }[];
};

const ListIdeas = ({ settings, contentFilter }: { settings: EdgeConfig; contentFilter: contentFilter }) => {
  const ideasPerPage = settings.listings.ideas_per_page;

  const router = useRouter();
  const [filters, setFilters] = useState<IdeaWhereInput>({ AND: [] });
  const [sort, setSort] = useState<IdeaOrderByWithRelationInput>({
    createdAt: 'desc'
  });
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = parseInt(ideasPerPage);
  const { data, isLoading } = api.ideas.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filters: filters as FilterType,
    sort
  });

  const [ideas, totalIdeas] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const handleSortChange = (newSort: IdeaOrderByWithRelationInput) => {
    setSort(newSort);
  };

  return (
    <>
      <div className="w-full max-w-6xl">
        <SearchIdea
          contentFilter={contentFilter}
          settings={settings}
          details={ideas}
          loading={isLoading}
          appliedFilters={(filters?.AND as IdeaWhereInput[]) ?? []}
          handleFilterChange={setFilters}
          handleSortChange={handleSortChange}
        />
        <div className="my-10">
          <Pagination
            viewing={viewing > totalIdeas ? totalIdeas : viewing}
            total={totalIdeas}
            elementsPerPage={elementsPerPage}
            currentPage={currentPage}
            isFirst={currentPage === 0}
            isLast={(currentPage + 1) * elementsPerPage >= totalIdeas}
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
                const page = tmp * elementsPerPage > totalIdeas ? totalIdeas / elementsPerPage - 1 : tmp;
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
              const page = Math.ceil(totalIdeas / elementsPerPage) - 1;
              router.query.page = page.toString();
              void router.push(router);
              setCurrentPage(page);
            }}
          />
        </div>
      </div>
    </>
  );
};

export default ListIdeas;
