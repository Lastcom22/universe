/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import PresentContestComponent from '@/components/ui-component/Contest/PresentContestComponent';
import PastContestComponent from '@/components/ui-component/Contest/PastContestComponent';
import NextContestComponent from '@/components/ui-component/Contest/NextContestComponent';
import Button from '@/components/ui-component/Button';
import { type ContestProps } from '@/components/contest/DetailContest';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type WithLanguageProps } from '@/hof/withLanguage';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Link from 'next/link';

interface Props {
  loading: boolean;
  details: ContestProps[] | undefined;
  filterStatusChange: (value: string) => void;
  status: string[]
}

function SearchContest({ checkPermission, loading, details, filterStatusChange, status, getLanguageId }: Props & WithLanguageProps & WithPermissionProps) {
  const t = useTranslations('Contest');
  const separatedContests = useMemo(
    () => {
      const now = new Date();
      return details?.reduce(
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
        { active: [] as ContestProps[], past: [] as ContestProps[], next: [] as ContestProps[] }
      )
    },
    [details, status]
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

  const isAllowedToCreateaContest = checkPermission('create_contest');

  return (
    <>
      <div>

        <div className="mb-8 grid grid-cols-3 gap-12">
          {filterStatus?.map((st) => {
            return (
              <Button
                key={st.value}
                label={st.text}
                iconLeft={status.includes(st.value) ? faTimes as IconProp : undefined}
                primary
                classButton={`${status.includes(st.value) ? 'bg-primary text-white border-black' : 'bg-white text-black'}`}
                onClick={() => {
                  filterStatusChange(st.value);
                }} />
            );
          })}
        </div>
        {isAllowedToCreateaContest && (
          <div className='w-full flex justify-end'>
            <Link href={'/contests/create'}>
              <Button label={t('create_contest')} classButton='text-white my-4 ' />
            </Link>
          </div>
        )}
        {loading && <>...</>}
        {!loading && (
          <>
            {separatedContests?.active && separatedContests?.active.length > 0 && (
              <div>
                <h1 className="mb-6">{t('active-contest')}</h1>
                <div className={`grid w-full gap-x-4 gap-y-12 max-sm:grid-cols-1 ${separatedContests?.active.length == 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {separatedContests?.active.map((contest) => {
                    return (
                      <PresentContestComponent
                        key={`contest-${contest.id}`}
                        contest={contest}
                        oneColumn={separatedContests?.active.length == 1}
                        getLanguageId={getLanguageId}
                      />
                    );
                  })}
                </div>
              </div>
            )}
            {separatedContests?.next && separatedContests?.next.length > 0 && (
              <div className='my-14'>
                <h1 className="my-6">{t('planned-contest')}</h1>
                <div className="grid w-full grid-cols-2 gap-x-4 gap-y-12 max-sm:grid-cols-1">
                  {separatedContests?.next.map((contest) => {
                    return <NextContestComponent key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />;
                  })}
                </div>
              </div>
            )}
            {separatedContests?.past && separatedContests?.past.length > 0 && (
              <div>
                <h1 className="my-6">{t('finished-contest')}</h1>
                <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12 max-sm:grid-cols-1">
                  {separatedContests?.past.map((contest) => {
                    return <PastContestComponent key={`contest-${contest.id}`} contest={contest} getLanguageId={getLanguageId} />;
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

export default withPermission(SearchContest);
