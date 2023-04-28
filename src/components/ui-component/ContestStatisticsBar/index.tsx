import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import type { Contest, Idea } from '@prisma/client';
import { type SizeProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import type { ContestProps } from '@/pages/contests/[id]/view'; 

interface Props {
  contest: ContestProps;
  textBlack?: boolean;
  size: SizeProp | undefined;
}

const ContestStatisticsBar = ({ contest, textBlack, size }: Props) => {
  const t = useTranslations('Contest');
  const totalInfo = contest.ideas?.reduce(
    (acc, elem) => {
      return { views: acc.views + elem.idea.totalViews, comments: acc.comments + elem.idea.totalComments, likes: acc.likes + elem.idea.totalLikes };
    },
    { views: 0, comments: 0, likes: 0 }
  );

  return (
    <>
      <div
        className={`
		${textBlack ? 'text-black' : 'text-white'}`}
      >
        <div className="mx-4 border-b pb-3">
          <FontAwesomeIcon icon={faLightbulb} size="xl" /> {t('ideaCounter')} {contest.ideas.length}
        </div>
        <div className="flex flex-1 flex-row justify-around pt-3">
          <div>
            <FontAwesomeIcon icon={faEye} size={size} /> {totalInfo.views}
          </div>
          <div>
            <FontAwesomeIcon icon={faComment} size={size} /> {totalInfo.comments}
          </div>
          <div>
            <FontAwesomeIcon icon={faThumbsUp} size={size} /> {totalInfo.likes}{' '}
          </div>
        </div>
      </div>
    </>
  );
};

export default ContestStatisticsBar;
