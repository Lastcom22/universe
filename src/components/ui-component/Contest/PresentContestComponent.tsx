import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import { faTrophy, faLock } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '@/components/ui-component/Button';
import { LinearProgress } from '@mui/material';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { ContestVisibility } from '@prisma/client';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import { type ContestPropsCard } from '../SearcherContest/SearchContest';

const PresentContestComponent = ({
  contest,
  oneColumn,
  getLanguageId
}: { contest: ContestPropsCard; oneColumn: boolean } & WithLanguageProps) => {
  const t = useTranslations('Contest');

  const totalInfo = contest.ideas?.reduce(
    (acc, elem) => {
      return {
        views: acc.views + elem.idea?.totalViews ?? 0,
        comments: acc.comments + elem.idea?.totalComments ?? 0,
        likes: acc.likes + elem.idea?.totalVotes ?? 0
      };
    },
    { views: 0, comments: 0, likes: 0 }
  );

  const language = getLanguageId();

  const { contestInfo, roomInfo } = useMemo(() => {
    return {
      contestInfo: contest?.contestInfo.find((x) => x.languageId === language) || contest?.contestInfo[0],
      roomInfo: contest?.room?.roomInfo.find((x) => x.languageId === language) || contest?.room?.roomInfo[0]
    };
  }, [language, contest]);

  const now = new Date();
  const percent = ((now.getTime() - contest.startDate.getTime()) / (contest.endDate.getTime() - contest.startDate.getTime())) * 100;
  const daysLeft = Math.ceil((contest.endDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

  const contestCycle: ({ name: string; label: string; value: string } | undefined)[] = [
    { name: 'start', label: t('start'), value: 'bg-primary' },
    contest.voteDate ? { name: 'vote', label: t('vote'), value: contest.voteDate > now ? 'bg-primary' : 'bg-gray-500' } : undefined,
    contest.deliberationDate
      ? { name: 'deliberation', label: t('deliberation'), value: contest.deliberationDate > now ? 'bg-primary' : 'bg-gray-500' }
      : undefined,
    { name: 'end', label: t('end'), value: 'bg-gray-500' }
  ];

  const cicleInfo = contestCycle.reduce(
    (acc, elem) => {
      return elem !== undefined
        ? {
            label: acc.label + (acc.label !== '' ? ',' : '') + elem?.label,
            elements: [
              ...acc.elements,
              <div key={elem.name} className="align-center flex flex-row items-center">
                <span className={`m-1 rounded-full ${elem.value} h-2 w-2`}></span>
                <span className="m-1 self-center text-xs text-slate-400">
                  {elem.name !== 'end' ? <FontAwesomeIcon icon={faChevronRight as IconProp} /> : ''}
                </span>
              </div>
            ]
          }
        : acc;
    },
    { label: '', elements: [] as JSX.Element[] }
  );

  return (
    <div className="relative rounded border hover:shadow-md bg-white">
      <Link href={`/contests/${contest?.id ?? ''}/view`}>
        <div className={oneColumn ? 'mb-24 grid grid-cols-2 max-sm:grid-cols-1 ' : 'mb-14 grid grid-cols-1'}>
          <div className="relative h-auto max-h-52 overflow-hidden">
            <div className="absolute top-5 rounded">
              <FontAwesomeIcon icon={faTrophy as IconProp} size="lg" className="ml-4 bg-primary p-2 text-white" />
            </div>
            {contest.visibility === ContestVisibility.PRIVATE && (
              <div className="absolute right-4 top-5">
                <span className="label-text-xs z-10 rounded-sm bg-primary p-1 text-white">
                  <FontAwesomeIcon icon={faLock as IconProp} size="xs" /> {t('private')}
                </span>
              </div>
            )}
            {contest.room && (
              <Link href={`/rooms/${contest.room.id}/view`}>
                <div className="absolute right-20 top-5 rounded ">
                  <FontAwesomeIcon
                    icon={faComment as IconProp}
                    size="sm"
                    className="hover:bg-primary-dark cursor-pointer rounded-full bg-primary p-2 text-white"
                    title={roomInfo?.name}
                  />
                </div>
              </Link>
            )}
            <div className="w-full">
              <Image
                alt={contestInfo?.title ?? ''}
                src={contest.image || '/assets/images/contest.png'}
                width={600}
                height={0}
                className="w-full bg-cover"
              />
            </div>
          </div>
          <div className="bg-white pb-8 pl-6">
            <HTMLEllipsis
              unsafeHTML={contestInfo?.title}
              maxLine={oneColumn ? 2 : 5}
              ellipsis="..."
              basedOn="letters"
              className={oneColumn ? 'mt-3 h-16 text-xl ' : 'mt-3 text-xl'}
            />
            <div className={oneColumn ? 'mr-5 mt-5 text-primary' : ' mt-8 w-11/12 text-primary'}>
              <LinearProgress color="inherit" variant="determinate" value={percent} style={{ height: 20 }} sx={{ borderRadius: 1 }} />
            </div>
            <div className="mt-3 flex flex-row	justify-between pl-6 pr-8">
              <div className="ml-2 text-primary max-sm:pr-4">
                <FontAwesomeIcon icon={faCalendar as IconProp} size="xs" className="m-auto mr-1" />
                <span className="text-xs">
                  {daysLeft} {t('days_to_share_ideas')}
                </span>
              </div>
              <div className="flex flex-row flex-wrap items-center max-sm:flex-nowrap">
                <span className={`label-text-xs m-1 mb-12 h-2 w-2 text-primary`}>{cicleInfo.label}</span>
                {cicleInfo.elements}
              </div>
            </div>
          </div>
        </div>
      </Link>

      <div className="absolute bottom-0 left-0 right-0">
        <div className="grid-row-2 grid border-t border-t-sky-500 bg-neutral-100 px-4 py-4">
          <div className="flex justify-between">
            <div>
              <FontAwesomeIcon icon={faLightbulb as IconProp} size="sm" className="m-auto" />
              <span className="pr-5 font-bold">
                {t('ideas')} {contest.ideas.length}{' '}
              </span>
            </div>
            <span>
              <Link href={`/contests/${contest?.id ?? ''}/view`}>
                <Button classButton="text-white" label={t('view_contest')} />
              </Link>
            </span>
          </div>
          <div>
            <span className="border-r border-r-black pr-3 text-xs">
              <FontAwesomeIcon icon={faEye as IconProp} /> {totalInfo.views}
            </span>
            <span className="border-r border-r-black pl-3 pr-3 text-xs">
              <FontAwesomeIcon icon={faComment as IconProp} /> {totalInfo.comments}
            </span>
            <span className="pl-3 text-xs">
              <FontAwesomeIcon icon={faThumbsUp as IconProp} /> {totalInfo.likes}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresentContestComponent;
