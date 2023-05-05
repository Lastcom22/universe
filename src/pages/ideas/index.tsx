/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState, useMemo } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import SearchIdea from '@/components/ui-component/SearcherIdea/SearchIdea';
import PaginationButton from '@/components/ui-component/PaginationButton';
import { faAngleRight, faAngleLeft, faAnglesRight, faAnglesLeft } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { type Prisma } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import Pagination from '@/components/ui-component/Pagination';

type IdeaWhereInput = Prisma.IdeaWhereInput;
type IdeaOrderByWithRelationInput = Prisma.IdeaOrderByWithRelationInput;

type FilterType = {
  AND: {
    OR?: {
      title?: { contains?: string };
      description?: { contains?: string };
    }[];
  }[];
  statusId?: string;
};
const Ideas = ({}) => {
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
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const [ideas, totalIdeas] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const handleSortChange = (newSort: IdeaOrderByWithRelationInput) => {
    setSort(newSort);
  };

  return (
    <div className="w-full max-w-6xl">
      <SearchIdea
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
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Ideas.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Ideas.messages = ['Ideas', 'Pagination', ...Layout.messages];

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
