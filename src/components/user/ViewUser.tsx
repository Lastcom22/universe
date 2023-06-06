import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import Loader from '@/components/ui-component/Loader';
import { useTranslations } from 'next-intl';
import UserInfo from '@/components/ui-component/UserInfo';
import UserStats from '../ui-component/UserStats';
import UserTabs from '@/components/ui-component/UserTabs';
import type { Idea, IdeaSubscription, Room, User } from '@prisma/client';
import { type IdeaView } from '../ui-component/Idea';

export type FullUser = User & {
    subscriptions: IdeaSubscription,
    ideas: IdeaView[]
    rooms: Room[]
}


const ViewUser = ({user, isLoading}: {user: FullUser, isLoading?: boolean}) => {
    const t = useTranslations('ViewUser');
    
    const subscriptionIdeas = user.subscriptions.map((sub) => sub.idea)    
    const draftIdeas = user.ideas.filter((idea) => idea.state === "DRAFT")
    
    if (isLoading) {
        return <Loader />;
    }
    if (!user) {
        return null;
    }
    

    return (
        <>
            <div className="w-full">
                <div className="w-full">
                    {user && <UserInfo user={user} />}
                </div>
                <div className="mt-5">
                    {user && <UserStats user={user} />}
                </div>
                <div className='mt-2 flex justify-end hover:text-secondary text-xs'>
                        {t('report')}
                    <FontAwesomeIcon icon={faTriangleExclamation} size="sm" className='ml-1 pt-1' />
                </div>
                <div className="mt-20 rounded-t">
                {user && <UserTabs user={user} subscriptionIdeas={subscriptionIdeas} draftIdeas={draftIdeas} />}
                </div>
            </div>
        </>
    );
};

export default ViewUser;