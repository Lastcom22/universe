/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState, useMemo } from 'react';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import { type Prisma } from '@prisma/client';
import SearchContest from '@/components/ui-component/SearcherContest/SearchContest';
import { stat } from 'fs';

const Contests = ({}) => {
  const [status, setStatus] = useState([] as string[]);

  const now = new Date();

  type DateFilter = { gte?: Date; lte?: Date };
  type StatusFilterType = {
    startDate?: DateFilter;
    endDate?: DateFilter;
    AND?: {
      startDate?: DateFilter;
      endDate?: DateFilter;
    }[];
  };

  const queries: { [name: string]: StatusFilterType } = {
    active: { AND: [{ startDate: { lte: now } }, { endDate: { gte: now } }] },
    past: { endDate: { lte: now } },
    next: { startDate: { gte: now } }
  };

  const queryFilter = useMemo(() => {
    return status.length > 0
      ? status.reduce(
          (acc, st) => {
            return { OR: [...acc.OR, queries[st] as StatusFilterType] };
          },
          { OR: [] as StatusFilterType[] }
        )
      : undefined;
  }, [status]);

  const { data, isLoading } = api.contest.getAll.useQuery({ filters: queryFilter });

  const filterStatusChange = (value: string) => {
    setStatus((prevStatus) => {
      return prevStatus.includes(value) ? prevStatus.filter((status) => status !== value) : [...prevStatus, value];
    });
  };
  return (
    <div className="w-full max-w-6xl">
      <SearchContest details={data!} loading={isLoading} filterStatusChange={filterStatusChange} status={status} />
    </div>
  );
};

Contests.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

Contests.messages = ['Contest', ...Layout.messages];

export default Contests;

export async function getServerSideProps() {
  const messages = await getLocaleMessages('en', Contests.messages);

  return {
    props: {
      messages
    }
  };
}
