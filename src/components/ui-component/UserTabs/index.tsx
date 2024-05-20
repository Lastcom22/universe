import Badge, { type BadgeProps } from '@mui/material/Badge';
import { styled } from '@mui/material/styles';
import { useTranslations } from 'next-intl';
import { useState, Suspense } from 'react';
import { type IdeaView } from '../Idea';
import CommentView, { type CommentIdeaView } from '../CommentView';
import RoomListOfCards from '../RoomList';
import type { Comment, Idea, Room, User, UserDetails } from '@prisma/client';
import SearchList from '../SearcherIdea/SearchList';
import React from 'react';
import UserCard from '../UserCard';
import { useSession } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';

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
    <li
      className={`
                flex-1 cursor-pointer rounded-t px-5 py-2 text-center
                hover:bg-slate-100 hover:text-secondary
                ${section === sectionTarget ? 'bg-slate-100 ' : 'bg-slate-200'}
        `}
      onClick={() => onClick(sectionTarget)}
    >
      {label}
    </li>
  );
};

const StyledBadge = styled(Badge)<BadgeProps>(() => ({
  '& .MuiBadge-badge': {
    color: '#fff',
    backgroundColor: '#202020'
  }
}));

interface UserProps {
  user: User & {
    ideas: Idea[];
    Comment: Comment[];
    rooms: Room[];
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
  };
  subscriptionIdeas: Idea[] | undefined;
  draftIdeas: Idea[] | undefined;
}

const UserTabs = ({ setting, user, subscriptionIdeas, draftIdeas }: { setting: EdgeConfig } & UserProps) => {
  const t = useTranslations('ViewUser');
  const [section, setSection] = useState<Sections>(Sections.ideas);
  const { data: session } = useSession();
  const disabledRoom = setting.rooms.disabled === 'true';

  const isUser = session?.user.id;

  const followers = user.followers?.map((followerData) => followerData.follower);

  const following = user.following?.map((followingData) => followingData.following);

  return (
    <>
      <ul className="mb-10 flex w-full list-none gap-y-2 border-l-2 border-t-2 max-sm:flex-col">
        <StyledBadge className="flex-1 basis-1/6 border-r-2" badgeContent={user.ideas.filter((x) => x.state === 'PUBLISHED').length}>
          <Tab label={t('tab.ideas')} onClick={setSection} section={section} sectionTarget={Sections.ideas} />
        </StyledBadge>
        {session && !disabledRoom && (
          <StyledBadge className="flex-1 basis-1/6" badgeContent={user.rooms.length}>
            <Tab label={t('tab.rooms')} onClick={setSection} section={section} sectionTarget={Sections.rooms} />
          </StyledBadge>
        )}

        <StyledBadge className="flex-1 basis-1/6" badgeContent={subscriptionIdeas?.length}>
          <Tab label={t('tab.favorites')} onClick={setSection} section={section} sectionTarget={Sections.fav} />
        </StyledBadge>
        {isUser === user.id && (
          <StyledBadge className="flex-1 basis-1/6" badgeContent={draftIdeas?.length}>
            <Tab label={t('tab.draft')} onClick={setSection} section={section} sectionTarget={Sections.draft} />
          </StyledBadge>
        )}
        {session && (
          <StyledBadge className="flex-1 basis-1/6" badgeContent={user?.Comment.length}>
            <Tab label={t('tab.comments')} onClick={setSection} section={section} sectionTarget={Sections.comments} />
          </StyledBadge>
        )}
        <StyledBadge className="flex-1 basis-1/6" badgeContent={followers?.length}>
          <Tab label={t('tab.followers')} onClick={setSection} section={section} sectionTarget={Sections.follow} />
        </StyledBadge>
      </ul>

      <div className="w-full">
        <Suspense>
          {section === Sections.ideas && (
            <SearchList settings={setting} filteredIdeas={user.ideas.filter((x) => x.state === 'PUBLISHED') as IdeaView[]} />
          )}
          {section === Sections.rooms && <RoomListOfCards rooms={user.rooms} />}
          {section === Sections.fav && <SearchList settings={setting} filteredIdeas={subscriptionIdeas as IdeaView[]} />}
          {section === Sections.draft && <SearchList settings={setting} filteredIdeas={draftIdeas as IdeaView[]} />}
          {section === Sections.comments &&
            user?.Comment.map((comment) => (
              <CommentView key={`comments-${comment.id}`} comment={comment as CommentIdeaView} settings={setting} />
            ))}
          {section === Sections.follow && (
            <>
              <div>
                <StyledBadge badgeContent={followers?.length}>
                  <div style={{ display: 'flex', alignItems: 'center', padding: '2px', fontSize: '21px' }} className="mb-5">
                    {t('tab.follow')}
                  </div>
                </StyledBadge>
                <div className="flex flex-wrap max-sm:flex-col">
                  {followers?.map((follower) => (
                    <div key={follower.id} className="w-1/4 max-sm:w-full">
                      <UserCard key={`user-${follower.id}`} user={follower} setting={setting} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <StyledBadge badgeContent={following?.length}>
                  <div style={{ display: 'flex', alignItems: 'center', padding: '2px', fontSize: '21px' }} className="mb-5">
                    {t('tab.following')}
                  </div>
                </StyledBadge>
                <div className="flex flex-wrap max-sm:flex-col">
                  {following?.map((follow) => (
                    <div key={follow.id} className="w-1/4 max-sm:w-full">
                      <UserCard key={`user-${follow.id}`} user={follow} setting={setting} />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </Suspense>
      </div>
    </>
  );
};

export default UserTabs;
