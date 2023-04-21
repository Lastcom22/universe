/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo, useState } from 'react';

import type { Contest } from '@prisma/client';
import { useTranslations } from 'next-intl';
import PresentContestComponent from '../Contest/PresentContestComponent';
import PastContestComponent from '../Contest/PastContestComponent';
import NextContestComponent from '../Contest/NextContestComponent';
import Button from '../Button';

interface Props {
  loading: boolean;
  details: Contest[] | undefined;
  filterStatusChange: (value: string) => void;
  status: string[]
}

function SearchContest({ loading, details, filterStatusChange, status }: Props) {
  const t = useTranslations('Contest');

  
  const now = new Date();

  const separatedContests = useMemo(
    () =>
      details?.reduce(
        (acc, elem) => {
          return {
            active:
              status.length == 0 || status.includes('active')
                ? [...acc.active, ...(elem.startDate <= now && elem.endDate >= now ? [elem] : [])]
                : [],
            past: status.length == 0 || status.includes('past') ? [...acc.past, ...(elem.endDate <= now ? [elem] : [])] : [],
            next: status.length == 0 || status.includes('next') ? [...acc.next, ...(elem.startDate >= now ? [elem] : [])] : []
          };
        },
        { active: [] as Contest[], past: [] as Contest[], next: [] as Contest[] }
      ),
    [details]
  );

  interface OptionsProps {
    value: string;
    text: string;
  }
  const filterStatus: OptionsProps[] = [
    { value: 'active', text: t('active-contest') },
    { value: 'next', text: t('planned-contest') },
    { value: 'past', text: t('finished-contest') }
  ];

  return (
    <>
      <div>
        <div className="mb-8 grid grid-cols-3">
          {filterStatus?.map((status) => {
            return (
              <Button
                label={status.text}
                primary
                classButton=""
                onClick={() => {
                  filterStatusChange(status.value);
                }}/>
            );
          })}
        </div>
        {loading && <>...</>}
        {!loading && (
          <>
            {separatedContests?.active && separatedContests?.active.length > 0 && (
              <div>
                <h1 className="mb-4">{t('active-contest')}</h1>
                <div className={`grid w-full gap-x-4 gap-y-12 ${separatedContests?.active.length == 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {separatedContests?.active.map((contest) => {
                    return (
                      <PresentContestComponent
                        key={`contest-${contest.id}`}
                        contest={contest}
                        oneColumn={separatedContests?.active.length == 1}
                      />
                    );
                  })}
                </div>
              </div>
            )}
            {separatedContests?.next && separatedContests?.next.length > 0 && (
              <div>
                <h1 className="my-4">{t('planned-contest')}</h1>
                <div className="grid w-full grid-cols-2 gap-x-4 gap-y-12">
                  {separatedContests?.next.map((contest) => {
                    return <NextContestComponent key={`contest-${contest.id}`} contest={contest} />;
                  })}
                </div>
              </div>
            )}
            {separatedContests?.past && separatedContests?.past.length > 0 && (
              <div>
                <h1 className="my-4">{t('finished-contest')}</h1>
                <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12">
                  {separatedContests?.past.map((contest) => {
                    return <PastContestComponent key={`contest-${contest.id}`} contest={contest} />;
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default SearchContest;
