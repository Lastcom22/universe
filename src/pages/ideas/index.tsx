/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState, useMemo } from 'react';
import { getLocaleMessages, getUserLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import SearchIdea from '@/components/ui-component/SearcherIdea/SearchIdea';
import PaginationButton from '@/components/ui-component/PaginationButton';
import { faAngleRight, faAngleLeft, faAnglesRight, faAnglesLeft } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { type Prisma} from '@prisma/client';
import { GetServerSidePropsContext } from 'next';

type IdeaWhereInput = Prisma.IdeaWhereInput
type IdeaOrderByWithRelationInput = Prisma.IdeaOrderByWithRelationInput

const Pagination = ({
  viewing,
  total,
  elementsPerPage,
  currentPage,
  isFirst,
  isLast,
  goToPage,
  nextPage,
  prevPage,
  firstPage,
  lastPage
}: {
  viewing: number;
  total: number;
  elementsPerPage: number;
  currentPage: number;
  isFirst?: boolean;
  isLast?: boolean;
  goToPage: (page: number) => () => void;
  nextPage: () => void;
  prevPage: () => void;
  firstPage: () => void;
  lastPage: () => void;
}) => {
  const t = useTranslations('Ideas');

  const pages: Array<number> = useMemo(() => {
    const arrLen = Math.ceil(total / elementsPerPage);
    return new Array<number>(arrLen > 0 ? arrLen : 0).fill(0);
  }, [total, elementsPerPage]);

  return (
    <>
      <div className="flex w-full flex-col items-end gap-10 pt-10">
        <div>
          {!isFirst && <PaginationButton label={t('pagination.button.first')} icon={faAnglesLeft} onClick={firstPage} iconStart />}
          {!isFirst && <PaginationButton label={t('pagination.button.prev')} icon={faAngleLeft} onClick={prevPage} iconStart />}

          {!(total <= elementsPerPage) &&
            pages.map((_, pageNum) => (
              <PaginationButton
                active={pageNum === currentPage}
                key={`page-btn-${pageNum}`}
                label={(pageNum + 1).toString()}
                icon={faAngleLeft}
                onClick={goToPage(pageNum)}
              />
            ))}

          {!isLast && <PaginationButton label={t('pagination.button.next')} icon={faAngleRight} onClick={nextPage} iconEnd />}
          {!isLast && <PaginationButton label={t('pagination.button.last')} icon={faAnglesRight} onClick={lastPage} iconEnd />}
        </div>
        <p>
          {t('pagination.show')}{' '}
          <b>
            {currentPage * elementsPerPage + 1} - {viewing}
          </b>{' '}
          {t('pagination.ideas_of')} <b>{total}</b>
        </p>
      </div>
    </>
  );
};
type FilterType = {
  AND: {
    OR?: {
      title?: {contains?: string},
      description?: {contains?:string}
    }[]
  }[],
  statusId?: string
}
const Ideas = ({}) => {
  const router = useRouter();
  const [filters, setFilters] = useState<IdeaWhereInput>({AND: []});
  const [sort, setSort] = useState<IdeaOrderByWithRelationInput>({});
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 8;
  const { data, isLoading } = api.ideas.getAll.useQuery({ take: elementsPerPage, skip: currentPage * elementsPerPage, filters: filters as FilterType, sort });
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const [ideas, totalIdeas] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const handleSortChange = (newSort: IdeaOrderByWithRelationInput) => {
    setSort(newSort);
  };

  return (
    <div className="w-full max-w-6xl">
      {
        <>
          <SearchIdea
            details={ideas}
            loading={isLoading || lifeCycleGroupIsLoading}
            appliedFilters={filters?.AND as IdeaWhereInput[] ?? []}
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
        </>
      }
    </div>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Ideas.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Ideas.messages = ['Ideas', ...Layout.messages];

export default Ideas;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Ideas.messages);

  return {
    props: {
      messages
    }
  };
}