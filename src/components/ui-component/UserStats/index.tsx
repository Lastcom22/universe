/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import {
  faThumbsUp,
  faComment,
  faHeart,
  faCodeFork,
  faEye,
  faLightbulb,
  faStar,
  faTrophy,
  faThermometer,
  faComments
} from '@fortawesome/free-solid-svg-icons';
import React, { useState } from 'react';
import { type UserView, type userCountRelations, type userInfoCounts } from '@/pages/users/[id]/view';

interface UserStatsProps {
  user: UserView & { _count: userCountRelations };
  userInfo: userInfoCounts;
}

const UserStats = ({ user, userInfo }: UserStatsProps) => {
  const t = useTranslations('ViewUser');

  const [showTags, setShowTags] = useState(30);

  return (
    <div className="rounded border bg-white p-5 shadow-md">
      <div className="gap 12 mb-10 flex max-sm:flex-col">
        <div className="mr-6 flex basis-1/3 flex-col border-r-2 border-slate-200 max-sm:border-0">
          <div>
            <FontAwesomeIcon icon={faThermometer as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('points')}: ${user.totalKarma}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faEye as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('views')}: ${userInfo.totalViews}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faComment as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('comments')}: ${user._count.Comment}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faCodeFork as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('contributions')}: ${userInfo.contributionsAcceptedCount}`}</span>
          </div>
        </div>
        <div className="mr-6 flex basis-1/3 flex-col border-r-2 border-slate-200 max-sm:border-0">
          <div>
            <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('ideas')}: ${userInfo.IdeasPublished ?? 0}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faStar as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('featured')}: ${userInfo.totalIdeasFeatured}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faTrophy as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{t('winner')}</span>
          </div>
        </div>
        <div className="flex basis-1/3 flex-col">
          <div>
            <FontAwesomeIcon icon={faHeart as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('favorite')}: ${user._count.subscriptions}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faThumbsUp as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('vote')}: ${user._count.HistoricVoted}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faComments as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('room')}: ${user._count.rooms}`}</span>
          </div>
        </div>
      </div>
      {user.usedLabels.length > 0 && (
        <div className="flex w-full flex-row">
          <div className="mt-5">
            <p>{t('tags')}</p>
            <div className="flex flex-wrap space-x-1 p-1">
              {user.usedLabels.slice(0, showTags).map((tag) => (
                <div key={tag.id}>
                  <span className="label-text-xs mr-2 rounded border border-slate-500 p-1 text-gray-800" key={tag.id}>
                    {tag.name}
                  </span>
                </div>
              ))}
              {user.usedLabels.length > 30 && showTags !== user.usedLabels.length && (
                <button className="text-lg hover:cursor-pointer" onClick={() => setShowTags(user.usedLabels.length)}>
                  <b>...</b>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStats;
