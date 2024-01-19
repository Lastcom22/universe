import { useState, useEffect } from 'react';
import { api } from '@/utils/api';
import SearchIdea from '@/components/ui-component/SearcherIdea/SearchIdea';
import { useRouter } from 'next/router';
import { type Prisma } from '@prisma/client';
import Pagination from '@/components/ui-component/Pagination';
import React from 'react';
import { type FilterType } from '@/components/idea/ListIdeas';

type IdeaWhereInput = Prisma.IdeaWhereInput;
type IdeaOrderByWithRelationInput = Prisma.IdeaOrderByWithRelationInput;

const ListIdeas = ({ expert }: { expert?: boolean }) => {
  const router = useRouter();
  const [filters, setFilters] = useState<IdeaWhereInput>({ AND: [] });
  const [sort, setSort] = useState<IdeaOrderByWithRelationInput>({});
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 8;
  const { data, isLoading } = api.ideas.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filters: filters as FilterType,
    sort
  });
  const { data: user, isLoading: isLoadingUser } = api.users.me.useQuery();
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const [ideas, setIdeas] = useState(!isLoading && data ? data[0] ?? [] : []);
  const [totalIdeas, setTotalIdeas] = useState(!isLoading && data ? data[1] ?? 0 : 0);

  useEffect(() => {
    if (expert) {
      if (!isLoadingUser && user && data) {
        const ideasFilter = data[0].filter(
          (idea) =>
            (user.categories.some((categori) => categori.id === idea.category.id) && idea.ideaToContest.length <= 0) ||
            user.contests?.some((contest) => idea.ideaToContest.some((ideaCo) => ideaCo.contestId === contest.id))
        );
        setIdeas(ideasFilter);
        setTotalIdeas(ideasFilter.length);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expert, data, isLoading]);

  const viewing = elementsPerPage * (currentPage + 1);

  const handleSortChange = (newSort: IdeaOrderByWithRelationInput) => {
    setSort(newSort);
  };

  return (
    <>
      <div className="w-full max-w-6xl">
        <SearchIdea
          expert
          details={ideas}
          loading={isLoading || lifeCycleGroupIsLoading}
          appliedFilters={(filters?.AND as IdeaWhereInput[]) ?? []}
          lifeCycleGroupData={lifeCycleGroupData}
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
    </>
  );
};

export default ListIdeas;
