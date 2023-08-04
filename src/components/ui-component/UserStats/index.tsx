import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { type IconProp } from "@fortawesome/fontawesome-svg-core";
import { faThumbsUp, faComment, faHeart, faCodeFork, faEye, faLightbulb, faStar, faTrophy, faThermometer, faComments } from "@fortawesome/free-solid-svg-icons";
import type { Idea, User, IdeaTag } from "@prisma/client";
import React from "react";

interface UserStatsProps {
    user: User & {
        ideas: (Idea & { tags: IdeaTag[] })[]
    }
}

const UserStats = ({ user }: UserStatsProps) => {
    const t = useTranslations('ViewUser');

    const listTags = user.ideas.reduce((acc, elem) => {
        return [...acc, ...elem.tags]
    }, [] as IdeaTag[])

    return (
        <div className="rounded shadow-md bg-white border p-5">
            <div className="flex mb-10 max-sm:flex-col gap 12">
                <div className="flex flex-col basis-1/3 border-r-2 border-slate-200 mr-6 max-sm:border-0">
                    <div>
                        <FontAwesomeIcon icon={faThermometer as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('points')}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faEye as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('views')}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faComment as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('comments')}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faCodeFork as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('contributions')}</span>
                    </div>
                </div>
                <div className="flex flex-col basis-1/3 border-r-2 border-slate-200 mr-6 max-sm:border-0">
                    <div>
                        <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{`${t('ideas')}: ${user.ideas.length}`}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faStar as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('featured')}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faTrophy as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('winner')}</span>
                    </div>
                </div>
                <div className="flex flex-col basis-1/3">
                    <div>
                        <FontAwesomeIcon icon={faHeart as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('favorite')}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faThumbsUp as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('vote')}</span>
                    </div>
                    <div>
                        <FontAwesomeIcon icon={faComments as IconProp} size="xs" className='mr-1 text-primary' />
                        <span>{t('room')}</span>
                    </div>
                </div>
            </div>
            {listTags.length > 0 && (
                <div className="flex flex-row w-full">
                    <div className="mt-5">
                        <p>{t('tags')}</p>
                        {listTags.map((tag) =>
                            <span className="border border-slate-500 rounded p-1 label-text-xs text-gray-800 mr-2" key={tag.id}>{tag.name}</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserStats;