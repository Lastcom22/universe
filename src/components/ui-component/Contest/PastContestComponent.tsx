import Image from 'next/image';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faComment } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { faTrophy, faLock } from '@fortawesome/free-solid-svg-icons';
import { type ContestProps } from '@/components/contest/DetailContest';
import { ContestVisibility } from '@prisma/client';

const PastContestComponent = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');

  return (
    <div className="rounded border hover:shadow-md">
      <div className="bg-white">
        <Link href={`/contests/${contest?.id ?? ''}/view`}>
          <div className="relative h-24 overflow-hidden">
            <div className="absolute top-5 bottom-5 rounded">
              <FontAwesomeIcon icon={faTrophy} size="xs" className="ml-4 bg-white p-2 text-slate-500" />
            </div>
            {contest.visibility === ContestVisibility.PRIVATE && (
              <div className="absolute top-5 right-4">
                <span className="rounded bg-primary p-1 text-xs text-white">
                  <FontAwesomeIcon icon={faLock} /> {t('private')}
                </span>
              </div>
            )}
            {contest.room && (
              <div className="absolute top-5  right-20 rounded">
                <FontAwesomeIcon icon={faComment} size="sm" className="ml-4 bg-primary p-2 text-white" title={contest.room.name} />
              </div>
            )}
            <Image alt={contest.title} src={contest.image || ''} width={600} height={0} className="w-full" />
          </div>
          <h3 className="h-12 px-3 text-secondary">{contest.title}</h3>
        </Link>
        <div className="pl-3 pb-1 text-xs text-primary">
          <FontAwesomeIcon icon={faCalendar} size="xs" className="m-auto" />
          <span> {t('finished')}</span>
        </div>
        <div className="border-t-2 border-t-sky-500 bg-slate-100 py-3 px-3 text-sm">
          <FontAwesomeIcon icon={faLightbulb} size="sm" className="m-auto" />
          <span className="pr-5 font-bold">
            {t('ideas')} {contest.ideas.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PastContestComponent;
