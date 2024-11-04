import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Loader from '@/components/ui-component/Loader';
import { useTranslations } from 'next-intl';
import UserInfo from '@/components/ui-component/UserInfo';
import UserExpertInfo from '../ui-component/UserExpertInfo';
import UserStats from '../ui-component/UserStats';
import UserTabs from '@/components/ui-component/UserTabs';
import type {
  Idea,
  IdeaSubscription,
  Room,
  User,
  Category,
  UserDetails,
  HistoricVoted,
  Comment,
  AbuseReport,
  Complaints,
  IdeaToContest,
  Contest,
  ValueExtraField,
  UserExtraField
} from '@prisma/client';
import { type IdeaView } from '../ui-component/Idea';
import React, { useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import FlashMessage from '@/utils/flash-messages/messages';
import { type EdgeConfig } from '@/types/edge_config';
import ExtraFieldViewUser from '../ui-component/ViewExtraFieldUser/ExtraFieldUser';
import { type UserView, type userCountRelations, type userInfoCounts } from '@/pages/users/[id]/view';

export type FullUser = User & {
  subscriptions: (IdeaSubscription & { idea: Idea & { ideaToContest: (IdeaToContest & { contest: Contest })[]; authors: User[] } })[];
  ideas: IdeaView[];
  HistoricVoted: HistoricVoted[];
  rooms: Room[];
  categories: Category[];
  followers?: {
    follower: User & {
      _count: {
        ideas: number;
      };
      details: UserDetails | null;
    };
  }[];
  following?: {
    following: User & {
      _count: {
        ideas: number;
      };
      details: UserDetails | null;
    };
  }[];
  details: UserDetails;
  Comment: Comment[];
  AbuseReport: (AbuseReport & { Complaints: Complaints[] })[];
  valueExtraFields: (ValueExtraField & { userExtraField?: UserExtraField | null })[];
};

const ViewUser = ({
  user,
  isLoading,
  setting,
  userInfo
}: {
  userInfo: userInfoCounts;
  user: UserView & { _count: userCountRelations };
  isLoading?: boolean;
  setting: EdgeConfig;
}) => {
  const t = useTranslations('ViewUser');
  const { data: session } = useSession();
  const userReport = user.AbuseReport?.some((abuse) => abuse.status !== 'IGNORED');
  const [openFlash, setOpenFlash] = useState(userReport);
  const ComplaintsForUser = setting.features_activation.abuse_reports === 'true';

  const userMeId = session?.user.id;

  if (isLoading) {
    return <Loader />;
  }
  if (!user) {
    return null;
  }

  return (
    <>
      {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open severity="warning" message={t('reportAbuse')} />}
      <div>
        <div>{user && <UserInfo user={user} settings={setting} />}</div>
        {user.valueExtraFields.length > 0 && (
          <div className="mt-5">
            <ExtraFieldViewUser user={user} />
          </div>
        )}
        {user.categories.length > 0 && <div className="mt-5">{user && <UserExpertInfo user={user} />}</div>}
        <div className="mt-5">{user && <UserStats user={user} userInfo={userInfo} />}</div>
        {!user.AbuseReport.some((report) => report.Complaints.some((comp) => comp.userReportId === userMeId) && !report.Managed) &&
          ComplaintsForUser && (
            <div className="mt-2 flex justify-end text-xs ">
              <Link href={`../../users/${user?.id}/abuseReport`} className="hover:text-secondary">
                <div>
                  {t('report')}
                  <FontAwesomeIcon icon={faTriangleExclamation as IconProp} size="sm" className="ml-1 pt-1" />
                </div>
              </Link>
            </div>
          )}

        <div className="mt-20 rounded-t">{user && <UserTabs user={user} setting={setting} userInfo={userInfo} />}</div>
      </div>
    </>
  );
};

export default ViewUser;
