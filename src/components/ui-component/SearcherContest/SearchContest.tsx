/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo } from 'react';

import type { Prisma, Contest } from '@prisma/client';
import { useTranslations } from 'next-intl';
import PresentContestComponent from '../Contest/PresentContestComponent';
import PastContestComponent from '../Contest/PastContestComponent';
import NextContestComponent from '../Contest/NextContestComponent';

interface Props {
  loading: boolean;
  details: Contest[] | undefined;
}

function SearchContest({ loading, details }: Props) {
  const t = useTranslations('Contest');

  const now = new Date();

  const separatedContests = useMemo(
    () =>
      details?.reduce(
        (acc, elem) => {
          return {
            active: [...acc.active, ...(elem.startDate <= now && elem.endDate >= now ? [elem] : [])],
            past: [...acc.past, ...(elem.endDate <= now ? [elem] : [])],
            next: [...acc.next, ...(elem.startDate >= now ? [elem] : [])]
          };
        },
        { active: [] as Contest[], past: [] as Contest[], next: [] as Contest[] }
      ),
    [details]
  );

  return (
    <>
      <div>
        {loading && <>...</>}
        {!loading && (
          <>
            {(separatedContests?.active && separatedContests?.active.length>0) && 
              <div>
                <h1 className="mb-4">{t('active-concurso')}</h1>
                <div className={`grid w-full gap-x-4 gap-y-12 ${separatedContests?.active.length == 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {separatedContests?.active.map((contest) => {
                    return <PresentContestComponent key={`contest-${contest.id}`} contest={contest} oneColumn={separatedContests?.active.length == 1} />;
                  })}
                </div>
              </div>
            }
            {(separatedContests?.next && separatedContests?.next.length>0) && 
              <div>
                <h1 className="my-4">{t('planned-concurso')}</h1>
                <div className="grid w-full grid-cols-2 gap-x-4 gap-y-12">
                  {separatedContests?.next.map((contest) => {
                    return <NextContestComponent key={`contest-${contest.id}`} contest={contest} />;
                  })}
                </div>
              </div>
            }
            {(separatedContests?.past && separatedContests?.past.length>0) &&
              <div>
                <h1 className="my-4">{t('finished-concurso')}</h1>
                <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12">
                  {separatedContests?.past.map((contest) => {
                    return <PastContestComponent key={`contest-${contest.id}`} contest={contest} />;
                  })}
                </div>
              </div>
            }
          </>
        )}
      </div>
    </>
  );
}

export default SearchContest;
