import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faComment } from '@fortawesome/free-solid-svg-icons';
import { faTrophy, faLock } from '@fortawesome/free-solid-svg-icons';
import { type ContestProps } from '@/components/contest/DetailContest';
import { ContestVisibility } from '@prisma/client';

const NextContestComponent = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  const now = new Date();
  const daysLeft = Math.ceil((contest.startDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

  return (
    <div className="rounded border hover:shadow-md">
      <div className="bg-white">
        <Link href={`/contests/${contest?.id ?? ''}/view`}>
          <div className="relative h-48 overflow-hidden opacity-60">
            <div className="absolute top-5 rounded">
              <FontAwesomeIcon icon={faTrophy} size="sm" className="ml-4 bg-slate-500 p-3 text-white" />
            </div>
            {contest.visibility === ContestVisibility.PRIVATE && (
              <div className="absolute top-5 bottom-5 right-4">
                <span className="rounded bg-primary p-2 text-white label-text">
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
          <h3 className="h-12 px-3 py-2 text-secondary">{contest.title}</h3>
        </Link>
        <div className="py-5 pl-3 text-xs text-primary">
          <FontAwesomeIcon icon={faCalendar} size="xs" className="m-auto" />
          <span>
            {daysLeft} {t('contest-days-left')}
          </span>
        </div>
        <div className="border-t-2 border-t-sky-500 bg-slate-100 py-3 px-3 text-sm">
          <FontAwesomeIcon icon={faLightbulb} size="xs" className="m-auto" />
          <span> {t('next-concurso-ideas')}</span>
        </div>
      </div>
    </div>
  );
};

export default NextContestComponent;
