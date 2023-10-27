import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import { faTrophy, faLock } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '@/components/ui-component/Button';
import { type ContestProps } from '@/components/contest/DetailContest';
import { LinearProgress } from '@mui/material';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { ContestVisibility } from '@prisma/client';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';

const PresentContestComponent = ({ contest, oneColumn, getLanguageId }: { contest: ContestProps; oneColumn: boolean } & WithLanguageProps) => {
  const t = useTranslations('Contest');

  const totalInfo = contest.ideas?.reduce(
    (acc, elem) => {
      return { views: acc.views + elem.idea?.totalViews ?? 0, comments: acc.comments + elem.idea?.totalComments ?? 0, likes: acc.likes + elem.idea?.totalLikes ?? 0 };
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

  const contestCycle: ({ name: string; label: string, value: string } | undefined)[] = [
    { name: 'start', label: t('start'), value: 'bg-primary' },
    contest.voteDate ? { name: 'vote', label: t('vote'), value: contest.voteDate > now ? 'bg-primary' : 'bg-gray-500' } : undefined,
    contest.deliberationDate ? { name: 'deliberation', label: t('deliberation'), value: contest.deliberationDate > now ? 'bg-primary' : 'bg-gray-500' } : undefined,
    { name: 'end', label: t('end'), value: 'bg-gray-500' }
  ];

  const cicleInfo = contestCycle.reduce((acc, elem) => {
    return elem !== undefined ? {
      label: (acc.label + (acc.label !== "" ? "," : "") + elem?.label),
      elements: [
        ...acc.elements,
        <div key={elem.name} className="align-center flex flex-row items-center">
          <span className={`m-1 rounded-full ${elem.value} h-2 w-2`}></span>
          <span className="m-1 self-center text-xs text-slate-400">
            {elem.name !== 'end' ? <FontAwesomeIcon icon={faChevronRight as IconProp} /> : ''}
          </span>
        </div>
      ]
    } : acc

  }, { label: "", elements: [] as JSX.Element[] })

  return (
    <div className="rounded border hover:shadow-md">
      <Link href={`/contests/${contest?.id ?? ''}/view`}>
        <div className={oneColumn ? "grid grid-cols-2 max-sm:grid-cols-1" : "grid grid-cols-1"}>
          <div className="h-auto max-h-52 overflow-hidden relative">
            <div className="absolute top-5 rounded">
              <FontAwesomeIcon icon={faTrophy as IconProp} size="lg" className="bg-primary text-white p-2 ml-4" />
            </div>
            {contest.visibility === ContestVisibility.PRIVATE &&
              <div className="absolute top-5 right-4">
                <span className="label-text-xs bg-primary text-white p-1 rounded-sm z-10">
                  <FontAwesomeIcon icon={faLock as IconProp} size="xs" /> {t('private')}
                </span>
              </div>
            }
            {contest.room &&
              <div className="absolute top-5 right-20 rounded">
                <FontAwesomeIcon icon={faComment as IconProp} size="sm" className="bg-primary text-white p-2 ml-4" title={roomInfo?.name} />
              </div>
            }
            <div className='w-full'>
              <Image alt={contestInfo?.title ?? ''} src={contest.image || '/assets/images/contest.png'} width={600} height={0} className="w-full bg-cover" />
            </div>
          </div>
          <div className='bg-white pb-8 pl-6'>
            <h2 className={oneColumn ? "mt-3 h-16 text-xl " : "mt-3 ml-5 text-xl"}>{contestInfo?.title}</h2>
            <div className={oneColumn ? "mr-5 text-primary" : "mt-8 mx-auto text-primary w-11/12"}>
              <LinearProgress color="inherit" variant="determinate" value={percent} style={{ height: 20 }} sx={{ borderRadius: 1 }} />
            </div>
            <div className="flex flex-row justify-between	pr-8 pl-6 mt-3">
              <div className="text-primary max-sm:pr-4 ml-2">
                <FontAwesomeIcon icon={faCalendar as IconProp} size="xs" className="m-auto" />
                <span className="text-xs "> {daysLeft} {t('days_to_share_ideas')}</span>
              </div>
              <div className="flex flex-wrap flex-row items-center max-sm:flex-nowrap">
                <span className={`m-1 h-2 w-2 mb-12 text-primary label-text-xs`}>
                  {cicleInfo.label}
                </span>
                {cicleInfo.elements}
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-row-2 border-t border-t-sky-500 bg-neutral-100 py-4 px-4">
          <div className='flex justify-between'>
            <div>
              <FontAwesomeIcon icon={faLightbulb as IconProp} size="sm" className="m-auto" />
              <span className="pr-5 font-bold"> {t('ideas')} {contest.ideas.length} </span>
            </div>
            <span>
              <Button classButton="text-white" label={t('view_contest')} />
            </span>
          </div>
          <div>
            <span className="pr-3 border-r border-r-black text-xs">
              <FontAwesomeIcon icon={faEye as IconProp} /> {totalInfo.views}
            </span>
            <span className="pr-3 pl-3 border-r border-r-black text-xs">
              <FontAwesomeIcon icon={faComment as IconProp} /> {totalInfo.comments}
            </span>
            <span className='pl-3 text-xs'>
              <FontAwesomeIcon icon={faThumbsUp as IconProp} /> {totalInfo.likes}
            </span>
          </div>
        </div>
      </Link >
    </div >
  );
};

export default PresentContestComponent;
