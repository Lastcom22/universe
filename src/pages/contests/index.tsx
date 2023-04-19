/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState, useMemo } from 'react';
import { getLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import PaginationButton from '@/components/ui-component/PaginationButton';
import { faAngleRight, faAngleLeft, faAnglesRight, faAnglesLeft } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { type Prisma} from '@prisma/client';
import SearchContest from '@/components/ui-component/SearcherContest/SearchContest';

type ContestWhereInput = Prisma.ContestWhereInput
type ContestOrderByWithRelationInput = Prisma.ContestOrderByWithRelationInput

const Contests = ({}) => {

  const { data, isLoading } = api.contest.getAll.useQuery();

  const [contests, totalContests] = isLoading ? [[], 0] : data ?? [[], 0];


  return (
    <div className="w-full max-w-6xl">
      {
        <>
          <SearchContest
            details={contests}
            loading={isLoading}
          />
        </>
      }
    </div>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Contests.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Contests.messages = ['Contests', ...Layout.messages];

export default Contests;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps() {
  const messages = await getLocaleMessages('en', Contests.messages);

  return {
    props: {
      messages
    }
  };
}
