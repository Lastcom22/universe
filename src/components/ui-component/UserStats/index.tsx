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
import type { Idea, User, IdeaTag, HistoricVoted, IdeaSubscription, Room, Comment } from '@prisma/client';
import React, { useState } from 'react';

interface UserStatsProps {
  user: User & {
    ideas: (Idea & { tags?: IdeaTag[] })[];
    HistoricVoted: HistoricVoted[];
    subscriptions: (IdeaSubscription & { idea: Idea })[];
    rooms: Room[];
    Comment: Comment[];
  };
}

const UserStats = ({ user }: UserStatsProps) => {
  const t = useTranslations('ViewUser');

  const [showTags, setShowTags] = useState(30);

  const listTagsSet = user.ideas.reduce((acc, elem) => {
    return new Set([...acc, ...elem.tags!.map((tag) => JSON.stringify(tag))]);
  }, new Set<string>());

  const listTags: IdeaTag[] = Array.from(listTagsSet).map((tagString) => JSON.parse(tagString) as IdeaTag);

  const totalViews = user.ideas.reduce((acc, elem) => elem.totalViews + acc, 0);

  const totalIdeasFeatured = user.ideas.filter((idea) => idea.featured);

  const totalVoted = user.HistoricVoted;

  const favoriteIdeas = user.subscriptions;

  const comments = user.Comment.filter((com) => !com.isContribution).length;

  const contributionsAccepted = user.Comment.filter((com) => com.isContribution && com.accepted).length;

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
            <span>{`${t('views')}: ${totalViews}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faComment as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('comments')}: ${comments}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faCodeFork as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('contributions')}: ${contributionsAccepted}`}</span>
          </div>
        </div>
        <div className="mr-6 flex basis-1/3 flex-col border-r-2 border-slate-200 max-sm:border-0">
          <div>
            <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('ideas')}: ${user.ideas.length}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faStar as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('featured')}: ${totalIdeasFeatured.length}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faTrophy as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{t('winner')}</span>
          </div>
        </div>
        <div className="flex basis-1/3 flex-col">
          <div>
            <FontAwesomeIcon icon={faHeart as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('favorite')}: ${favoriteIdeas.length}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faThumbsUp as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('vote')}: ${totalVoted.length}`}</span>
          </div>
          <div>
            <FontAwesomeIcon icon={faComments as IconProp} size="xs" className="mr-1 text-primary" />
            <span>{`${t('room')}: ${user.rooms.length}`}</span>
          </div>
        </div>
      </div>
      {listTags.length > 0 && (
        <div className="flex w-full flex-row">
          <div className="mt-5">
            <p>{t('tags')}</p>
            <div className="flex flex-wrap space-x-1 p-1">
              {listTags.slice(0, showTags).map((tag) => (
                <div key={tag.id}>
                  <span className="label-text-xs mr-2 rounded border border-slate-500 p-1 text-gray-800" key={tag.id}>
                    {tag.name}
                  </span>
                </div>
              ))}
              {listTags.length > 30 && showTags !== listTags.length && (
                <div className="text-lg hover:cursor-pointer" onClick={() => setShowTags(listTags.length)}>
                  <b>...</b>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStats;
