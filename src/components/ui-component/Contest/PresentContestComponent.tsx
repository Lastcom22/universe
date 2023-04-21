import { type Idea } from '@prisma/client';
import type { User, IdeaCategory, LifeCycle, LifeCycleGroup, Comment, IdeaToUser } from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Image from 'next/image';
import Link from 'next/link';
import { Contest } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faLightbulb, faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import ProgressBarCard from '@/components/ui-component/ProgressBarCard';
import Button from '@/components/ui-component/Button';
import { ContestProps } from '../SideBarContestDetail';

const PresentContestComponent = ({ contest, oneColumn }: { contest: ContestProps; oneColumn: boolean }) => {
  const t = useTranslations('Contest');

  const totalInfo = contest.ideas?.reduce(
    (acc, elem) => {
      return { views: acc.views + elem.totalViews, comments: acc.comments + elem.totalComments, likes: acc.likes + elem.totalLikes };
    },
    { views: 0, comments: 0, likes: 0 }
  );

  return (
    <div className="rounded border hover:shadow-md">
      <Link href={`/contests/${contest?.id ?? ''}/view`}>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-48 overflow-hidden">
            <Image alt={contest.title} src={contest.image || ''} width={600} height={0} className="w-full" />
          </div>
          <div className="">
            <h2 className="h-16 text-xl">{contest.title}</h2>
          </div>
        </div>
        <div className="border-t-2 border-t-sky-500 bg-slate-100 grid grid-cols-2 py-4 px-4">
          <div>
            <FontAwesomeIcon icon={faLightbulb} size="sm" className="m-auto" />
            <span className="border-r-2 pr-3 pr-5 font-bold"> ideas 0 </span>
            <span className="pr-5 pl-5">
              <FontAwesomeIcon icon={faEye} />
            </span>
            <span className="pr-5">
              <FontAwesomeIcon icon={faComment} />
            </span>
            <span>
              <FontAwesomeIcon icon={faThumbsUp} />
            </span>
          </div>
          <div className="text-right">
            <Button classButton="text-white" label="ver concurso" />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default PresentContestComponent;
