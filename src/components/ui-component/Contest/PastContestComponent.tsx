import Image from 'next/image';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faComment } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import { faTrophy, faLock } from '@fortawesome/free-solid-svg-icons';
import { ContestVisibility } from '@prisma/client';
import { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo } from 'react';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import { type ContestPropsCard } from '../SearcherContest/SearchContest';

const PastContestComponent = ({ contest, getLanguageId }: { contest: ContestPropsCard } & WithLanguageProps) => {
  const t = useTranslations('Contest');
  const language = getLanguageId();

  const { contestInfo, roomInfo } = useMemo(() => {
    return {
      contestInfo: contest?.contestInfo.find((x) => x.languageId === language) || contest?.contestInfo[0],
      roomInfo: contest?.room?.roomInfo.find((x) => x.languageId === language) || contest?.room?.roomInfo[0]
    };
  }, [language, contest]);

  return (
    <div className="rounded border hover:shadow-md">
      <div className="bg-white">
        <Link href={`/contests/${contest?.id ?? ''}/view`}>
          <div className="relative h-24 overflow-hidden">
            <div className="absolute bottom-5 top-5 rounded">
              <FontAwesomeIcon icon={faTrophy as IconProp} size="sm" className="-mt-3 ml-4 bg-white p-2 text-slate-500 max-sm:ml-1" />
            </div>
            {contest.visibility === ContestVisibility.PRIVATE && (
              <div className="absolute right-4 top-2 mt-0.5 flex flex-col">
                <span className="label-text-xs z-10 rounded-sm bg-primary p-1 text-white">
                  <FontAwesomeIcon icon={faLock as IconProp} /> {t('private')}
                </span>
              </div>
            )}
            {contest.room && (
              <Link href={`/rooms/${contest.room.id}/view`}>
                <div className="absolute right-20 top-2 rounded ">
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
            </div>{' '}
          </div>
          <HTMLEllipsis
            unsafeHTML={contestInfo?.title}
            maxLine={1}
            ellipsis="..."
            basedOn="letters"
            className="h-20 px-5 py-5 text-secondary"
          />
        </Link>
        <div className="pb-5 pl-5 text-xs text-primary">
          <FontAwesomeIcon icon={faCalendar as IconProp} size="sm" className="m-auto" />
          <span> {t('finished')}</span>
        </div>
        <div className="border-t border-t-sky-500 bg-neutral-100 px-4 py-4 text-sm">
          <FontAwesomeIcon icon={faLightbulb as IconProp} size="sm" className="m-auto" />
          <span className="pr-5 font-bold">
            {t('ideas')} {contest.ideas.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PastContestComponent;
