import { useState, useMemo } from 'react';
import { api } from '@/utils/api';
import SearchContest from '@/components/ui-component/SearcherContest/SearchContest';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type EdgeConfig } from '@/types/edge_config';
import { useRouter } from 'next/router';
import Pagination from '../ui-component/Pagination';

const ListContest = ({ getLanguageId, settings }: { settings: EdgeConfig } & WithLanguageProps) => {
  const [status, setStatus] = useState<string[]>([]);

  const router = useRouter();

  type DateFilter = { gte?: Date; lte?: Date };
  type StatusFilterType = {
    startDate?: DateFilter;
    endDate?: DateFilter;
    AND?: {
      startDate?: DateFilter;
      endDate?: DateFilter;
    }[];
  };

  const queries = useMemo(() => {
    const now = new Date();
    return {
      active: { AND: [{ startDate: { lte: now } }, { endDate: { gte: now } }] },
      past: { endDate: { lte: now } },
      next: { startDate: { gte: now } }
    } as { [name: string]: StatusFilterType };
  }, []);

  const queryFilter = useMemo(() => {
    return status.length > 0
      ? status.reduce((acc, st) => ({ OR: [...acc.OR, ...(([queries[st]] ?? []) as StatusFilterType[])] }), {
          OR: [] as StatusFilterType[]
        })
      : undefined;
  }, [status, queries]);

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 15;

  const { data, isLoading } = api.contest.getAll.useQuery({
    filters: queryFilter,
    take: elementsPerPage,
    skip: currentPage * elementsPerPage
  });

  const filterStatusChange = (value: string) => {
    setStatus((prevStatus) => {
      return prevStatus.includes(value) ? prevStatus.filter((status) => status !== value) : [...prevStatus, value];
    });
  };

  const viewing = elementsPerPage * (currentPage + 1);

  const countContest = data?.count ?? 0;

  return (
    <div className="w-full max-w-6xl">
      <SearchContest
        details={data?.contest}
        settings={settings}
        loading={isLoading}
        filterStatusChange={filterStatusChange}
        status={status}
        getLanguageId={getLanguageId}
      />
       <div className="my-10">
          <Pagination
            viewing={viewing > countContest ? countContest : viewing}
            total={countContest}
            elementsPerPage={elementsPerPage}
            currentPage={currentPage}
            isFirst={currentPage === 0}
            isLast={(currentPage + 1) * elementsPerPage >= countContest}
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
                const page = tmp * elementsPerPage > countContest ? countContest / elementsPerPage - 1 : tmp;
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
              const page = Math.ceil(countContest / elementsPerPage) - 1;
              router.query.page = page.toString();
              void router.push(router);
              setCurrentPage(page);
            }}
          />
        </div>
    </div>
  );
};

export default withLanguage(ListContest);
