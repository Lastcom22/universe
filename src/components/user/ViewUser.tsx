/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { lazy, useState, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import UserInfo from '@/components/ui-component/UserInfo';
import UserStats from '../ui-component/UserStats';
import Link from 'next/link';
import UserTabs from '@/components/ui-component/UserTabs';


const ViewUser = () => {
    const t = useTranslations('ViewUser');
    const router = useRouter();    
    const { data: session } = useSession();
    
    const { data: userData, isLoading, error } = api.users.get.useQuery({ id: session?.user.id! });
    
    const subscriptionIdeas = userData?.subscriptions.map((sub) => sub.idea)
    
    const draftIdeas = userData?.ideas.filter((idea) => idea.state === "DRAFT")
    
    if (error) {
        router.push('/notFound').catch((err) => console.error(err));
    }
    
    if (isLoading) {
        return <Loader />;
    }
    if (!userData) {
        return null;
    }
    

    return (
        <>
            <div className="w-full">
                <div>
                    {userData && <UserInfo user={userData} />}
                </div>
                <div className="mt-5">
                    {userData && <UserStats user={userData} />}
                </div>
                <div className='mt-2 flex justify-end hover:text-secondary text-xs'>
                    <Link href={'/'}>
                        {t('report')}
                    </Link>
                    <FontAwesomeIcon icon={faTriangleExclamation} size="sm" className='ml-1 pt-1' />
                </div>
                <div className="mt-20 rounded-t">
                {userData && <UserTabs user={userData} subscriptionIdeas={subscriptionIdeas} draftIdeas={draftIdeas} />}
                </div>
            </div>
        </>
    );
};

export default ViewUser;