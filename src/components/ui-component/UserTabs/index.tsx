import Badge, { type BadgeProps } from '@mui/material/Badge';
import { styled } from '@mui/material/styles';
import { useTranslations } from 'next-intl';
import { useState, Suspense } from 'react';
import RoomListOfCards from '../RoomList';
import React from 'react';
import { useSession } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';
import SearchListUser from '../SearcherIdea/SearchListUser';
import { type UserView, type userCountRelations, type userInfoCounts } from '@/pages/users/[id]/view';
import ListCommentsByUser from '../UserComments';
import FollowerAndFollow from '../followers';

enum Sections {
  'ideas',
  'fav',
  'rooms',
  'comments',
  'draft',
  'follow',
  'following'
}

const Tab = ({
  label,
  section,
  sectionTarget,
  onClick
}: {
  label: string;
  section: Sections;
  sectionTarget: Sections;
  onClick: (section: Sections) => void;
}) => {
  return (
    <button
      className={`
                flex-1 cursor-pointer rounded-t px-5 py-2 text-center
                hover:bg-slate-100 hover:text-secondary
                ${section === sectionTarget ? 'bg-slate-100 ' : 'bg-slate-200'}
        `}
      onClick={() => onClick(sectionTarget)}
    >
      {label}
    </button>
  );
};

const StyledBadge = styled(Badge)<BadgeProps>(() => ({
  '& .MuiBadge-badge': {
    color: '#fff',
    backgroundColor: '#202020'
  }
}));

interface UserProps {
  userInfo: userInfoCounts;
  user: UserView & { _count: userCountRelations };
}

const UserTabs = ({ setting, user, userInfo }: { setting: EdgeConfig } & UserProps) => {
  const t = useTranslations('ViewUser');
  const [section, setSection] = useState<Sections>(Sections.ideas);
  const { data: session } = useSession();
  const disabledRoom = setting.rooms.disabled === 'true';

  const isUser = session?.user.id;

  return (
    <>
      <ul className="mb-10 flex w-full list-none gap-y-2 border-l-2 border-t-2 max-sm:flex-col">
        <StyledBadge className="flex-1 basis-1/6 border-r-2" badgeContent={userInfo.IdeasPublished}>
          <Tab label={t('tab.ideas')} onClick={setSection} section={section} sectionTarget={Sections.ideas} />
        </StyledBadge>
        {session && !disabledRoom && (
          <StyledBadge className="flex-1 basis-1/6" badgeContent={user._count.rooms}>
            <Tab label={t('tab.rooms')} onClick={setSection} section={section} sectionTarget={Sections.rooms} />
          </StyledBadge>
        )}
        <StyledBadge className="flex-1 basis-1/6" badgeContent={user._count.subscriptions}>
          <Tab label={t('tab.favorites')} onClick={setSection} section={section} sectionTarget={Sections.fav} />
        </StyledBadge>
        {isUser === user.id && (
          <StyledBadge className="flex-1 basis-1/6" badgeContent={userInfo.IdeasDraft}>
            <Tab label={t('tab.draft')} onClick={setSection} section={section} sectionTarget={Sections.draft} />
          </StyledBadge>
        )}
        {session && (
          <StyledBadge className="flex-1 basis-1/6" badgeContent={user?._count.Comment}>
            <Tab label={t('tab.comments')} onClick={setSection} section={section} sectionTarget={Sections.comments} />
          </StyledBadge>
        )}
        <StyledBadge className="flex-1 basis-1/6" badgeContent={user._count.followers}>
          <Tab label={t('tab.followers')} onClick={setSection} section={section} sectionTarget={Sections.follow} />
        </StyledBadge>
      </ul>

      <div className="w-full">
        <Suspense>
          {section === Sections.ideas && <SearchListUser settings={setting} userId={user.id} />}
          {section === Sections.rooms && <RoomListOfCards userId={user.id} />}
          {section === Sections.fav && <SearchListUser settings={setting} userId={user.id} fav />}
          {section === Sections.draft && <SearchListUser settings={setting} userId={user.id} draft />}
          {section === Sections.comments && <ListCommentsByUser setting={setting} userId={user.id} />}
          {section === Sections.follow && (
            <>
              <div>
                <StyledBadge badgeContent={user._count?.followers}>
                  <div style={{ display: 'flex', alignItems: 'center', padding: '2px', fontSize: '21px' }} className="mb-5">
                    {t('tab.follow')}
                  </div>
                </StyledBadge>
                <FollowerAndFollow setting={setting} userId={user.id} flag="following" />
              </div>
              <div>
                <StyledBadge badgeContent={user._count?.following}>
                  <div style={{ display: 'flex', alignItems: 'center', padding: '2px', fontSize: '21px' }} className="mb-5">
                    {t('tab.following')}
                  </div>
                </StyledBadge>
                <FollowerAndFollow setting={setting} userId={user.id} flag="followers" />
              </div>
            </>
          )}
        </Suspense>
      </div>
    </>
  );
};

export default UserTabs;
