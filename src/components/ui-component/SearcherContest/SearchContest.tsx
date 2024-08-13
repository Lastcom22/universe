/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import PresentContestComponent from '@/components/ui-component/Contest/PresentContestComponent';
import PastContestComponent from '@/components/ui-component/Contest/PastContestComponent';
import NextContestComponent from '@/components/ui-component/Contest/NextContestComponent';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { type WithLanguageProps } from '@/hof/withLanguage';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Link from 'next/link';
import { Collapse } from '@mui/material';
import ChipFilter from '../ChipFilter';
import CircularButton from '../ButtonCircle/CircularButtonBig';
import Loader from '../Loader';
import Advice from '../Advice';
import { type EdgeConfig } from '@/types/edge_config';
import type { Category, Contest, ContestToLanguage, IdeaToContest, Room, RoomToLanguage } from '@prisma/client';
import { pickColorBasedOnBackground } from '@/utils/color';
import { env } from '@/env.mjs';

export type ContestPropsCard = Contest & {
  contestInfo: ContestToLanguage[];
  totalIdeasToContest?: number;
  ideas: (IdeaToContest & {
    idea: {
      id: string;
      totalComments: number;
      totalViews: number;
      totalVotes: number;
    };
  })[];
  room: (Room & { roomInfo: RoomToLanguage[] }) | null;
  categories: Category[];
};

interface Props {
  loading: boolean;
  details: ContestPropsCard[] | undefined;
  filterStatusChange: (value: string) => void;
  status: string[];
  settings: EdgeConfig;
}

function SearchContest({
  checkPermission,
  loading,
  details,
  filterStatusChange,
  status,
  settings,
  getLanguageId
}: Props & WithLanguageProps & WithPermissionProps) {
  //settings
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';

  const t = useTranslations('Contest');
  const [open, setOpen] = useState(false);
  const separatedContests = useMemo(() => {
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
      { active: [] as ContestPropsCard[], past: [] as ContestPropsCard[], next: [] as ContestPropsCard[] }
    );
  }, [details, status]);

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
        <div
          className={`inset-x-0 ${cmsDisabled ? 'z-50' : 'z-10'} w-full sm:ideation-top ${
            cmsDisabled ? '-mt-10' : 'max-sm:mt-[-43px] sm:mt-14 sm:bg-neutral-200'
          } sm:fixed `}
          style={{ color: pickColorBasedOnBackground(env.NEXT_PUBLIC_HEADER_COLOR ?? '#FFFFFF') }}
        >
          <div className="w-10/12 p-2">
            <div className={`mx-auto flex w-64 ${cmsDisabled ? '' : 'border-t border-white pt-3'}  text-center text-sm`}>
              <div className="flex text-xs hover:cursor-pointer hover:text-secondary" onClick={() => setOpen(!open)}>
                {t('Filter')}
                {open ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}{' '}
              </div>
            </div>
          </div>
          <Collapse in={open} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-9px]">
            <div className="flex flex-wrap justify-center p-4 ">
              {filterStatus.map((st) => (
                <div key={st.value} className="mb-2 mr-2">
                  <ChipFilter
                    active={status.includes(st.value) ?? false}
                    label={st.text}
                    onClick={() => filterStatusChange(st.value)}
                    onDelete={() => filterStatusChange(st.value)}
                  />
                </div>
              ))}
            </div>
          </Collapse>
        </div>
        <div className={`${cmsDisabled ? 'sm:-mt-9' : 'mt-9'} flex w-full justify-between`}>
          <div>
            <h2 className="font-medium">{t('contest')}</h2>
          </div>
          <div>
            {isAllowedToCreateaContest && (
              <Link href={'/contests/create'}>
                <CircularButton tooltip={t('create_contest')} />
              </Link>
            )}
          </div>
        </div>

        {loading && <Loader />}
        {!loading && (
          <>
            {separatedContests?.active && separatedContests?.active.length > 0 ? (
              <div>
                <h1 className="my-6">{t('active-contest')}</h1>
                <div
                  className={`grid w-full gap-x-4 gap-y-12 max-sm:grid-cols-1 ${
                    separatedContests?.active.length == 1 ? 'grid-cols-1' : 'grid-cols-2'
                  }`}
                >
                  {separatedContests?.active.map((contest) => {
                    return (
                      <PresentContestComponent
                        key={`contest-${contest.id}`}
                        contest={contest}
                        oneColumn={separatedContests?.active.length === 1}
                        getLanguageId={getLanguageId}
                      />
                    );
                  })}
                </div>
              </div>
            ) : (
              <Advice
                parentClassName="flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5 my-5"
                className="flex-1"
                advice={t('withoutContestActive')}
              />
            )}
            {separatedContests?.next && separatedContests?.next.length > 0 && (
              <div className="sm:my-14">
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
