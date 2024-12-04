import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { type Prisma } from '@prisma/client';

import { api } from '@/utils/api';
import SearchIdea from '@/components/ui-component/SearcherIdea/SearchIdea';
import Pagination from '@/components/ui-component/Pagination';
import { type EdgeConfig } from '@/types/edge_config';
import { type IFiltersExpertArea } from '@/components/profile/ExpertArea/expertArea';

type IdeaWhereInput = Prisma.IdeaWhereInput;
type IdeaOrderByWithRelationInput = Prisma.IdeaOrderByWithRelationInput;

const ListIdeasExpert = ({ setting, filtersExpertArea }: { setting: EdgeConfig; filtersExpertArea: IFiltersExpertArea }) => {
  const router = useRouter();

  const [filters, setFilters] = useState<IdeaWhereInput>({ AND: [] });
  const [sort, setSort] = useState<IdeaOrderByWithRelationInput>({});
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const ideasPerPage = setting.listings.ideas_per_page;
  const elementsPerPage = parseInt(ideasPerPage);
  const { data, isLoading } = api.ideas.getAllExperts.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filters: filtersExpertArea,
    sort
  });

  const [ideas, totalIdeas] = isLoading ? [[], 0] : data ?? [[], 0];
  
  const viewing = elementsPerPage * (currentPage + 1);

  const handleSortChange = (newSort: IdeaOrderByWithRelationInput) => {
    setSort(newSort);
  };

  return (
    <div className="w-full max-w-6xl space-y-6">
        <SearchIdea
          settings={setting}
          expert
          details={ideas}
          loading={isLoading}
          appliedFilters={(filters?.AND as IdeaWhereInput[]) ?? []}
          handleFilterChange={setFilters}
          handleSortChange={handleSortChange}
        />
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
  );
};

export default ListIdeasExpert;
