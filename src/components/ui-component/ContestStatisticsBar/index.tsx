import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faEye, faComment, faThumbsUp, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { type SizeProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import { type ContestProps } from '@/components/contest/DetailContest';

interface Props {
  contest: ContestProps;
  textBlack?: boolean;
  size: SizeProp | undefined;
}

const ContestStatisticsBar = ({ contest, textBlack }: Props) => {
  const t = useTranslations('Contest');

  const totalInfo = contest.ideas?.reduce(
    (acc, elem) => {
      return { views: acc.views + elem.idea?.totalViews ?? 0, comments: acc.comments + elem.idea?.totalComments ?? 0, likes: acc.likes + elem.idea?.totalLikes ?? 0 };
    },
    { views: 0, comments: 0, likes: 0 }
  );

  return (
    <>
      <div
        className={`
		${textBlack ? 'text-black' : 'text-white'}`}
      >
        <div className="mx-4 border-b pb-4">
          <FontAwesomeIcon icon={faLightbulb as IconProp} size="xl" /> {t('ideaCounter')} {contest.totalIdeasToContest}
        </div>
        <div className="flex flex-1 flex-row justify-around pt-4">
          <div>
            <FontAwesomeIcon icon={faEye as IconProp} size="sm" /> {totalInfo.views}
          </div>
          <div>
            <FontAwesomeIcon icon={faComment as IconProp} size="sm" /> {totalInfo.comments}
          </div>
          <div>
            <FontAwesomeIcon icon={faThumbsUp as IconProp} size="sm" /> {totalInfo.likes}
          </div>
        </div>
      </div>
    </>
  );
};

export default ContestStatisticsBar;
