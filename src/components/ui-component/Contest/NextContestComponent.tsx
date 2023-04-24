import { type Idea } from '@prisma/client';
import type { User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Image from 'next/image';
import Link from 'next/link';
import { Contest } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb } from '@fortawesome/free-solid-svg-icons';

const NextContestComponent = ({ contest }: { contest: Contest }) => {
  const t = useTranslations('Contest');
  const now = new Date()
  const daysLeft = Math.ceil(( contest.startDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

  return (
    <div className="rounded border hover:shadow-md">
      <div className="bg-white">
        <Link href={`/contests/${contest?.id ?? ''}/view`}>
          <div className="h-48 overflow-hidden">
            <Image alt={contest.title} src={contest.image || ''} width={600} height={0} className="w-full" />
          </div>
          <h3 className="h-12 px-3 py-2 text-secondary">{contest.title}</h3>
        </Link>
        <div className="pl-3 py-5 text-xs text-primary">
          <FontAwesomeIcon icon={faCalendar} size="xs" className="m-auto" />
          <span> {daysLeft} {t('contest-days-left')}</span>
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
