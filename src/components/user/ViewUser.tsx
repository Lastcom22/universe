import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Loader from '@/components/ui-component/Loader';
import { useTranslations } from 'next-intl';
import UserInfo from '@/components/ui-component/UserInfo';
import UserExpertInfo from '../ui-component/UserExpertInfo';
import UserStats from '../ui-component/UserStats';
import UserTabs from '@/components/ui-component/UserTabs';
import type { Idea, IdeaSubscription, Room, User, Category, UserDetails } from '@prisma/client';
import { type IdeaView } from '../ui-component/Idea';
import React from 'react';

export type FullUser = User & {
    subscriptions: (IdeaSubscription & { idea: Idea })[];
    ideas: IdeaView[]
    rooms: Room[]
    categories: Category[]
    followers?: { follower: User & {ideas: Idea[], details: UserDetails | null;} }[];
    following?: { following: User & {ideas: Idea[], details: UserDetails | null;} }[];
    details: UserDetails
}


const ViewUser = ({ user, isLoading }: { user: FullUser, isLoading?: boolean }) => {
    const t = useTranslations('ViewUser');

    const subscriptionIdeas = user.subscriptions.map((sub) => sub.idea)
    const draftIdeas = user.ideas.filter((idea) => idea.state === "DRAFT")

    console.log(user)

    if (isLoading) {
        return <Loader />;
    }
    if (!user) {
        return null;
    }


    return (
        <>
            <div>
                <div>
                    {user && <UserInfo user={user} />}
                </div>
                {user.categories.length > 0 && (
                    < div className="mt-5">
                        {user && <UserExpertInfo user={user} />}
                    </div>
                )}
                <div className="mt-5">
                    {user && <UserStats user={user} />}
                </div>
                <div className='mt-2 flex justify-end hover:text-secondary text-xs'>
                    {t('report')}
                    <FontAwesomeIcon icon={faTriangleExclamation as IconProp} size="sm" className='ml-1 pt-1' />
                </div>
                <div className="mt-20 rounded-t">
                    {user && <UserTabs user={user} subscriptionIdeas={subscriptionIdeas} draftIdeas={draftIdeas} />}
                </div>
            </div >
        </>
    );
};

export default ViewUser;
