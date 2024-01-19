import Badge, { type BadgeProps } from '@mui/material/Badge';
import { styled } from "@mui/material/styles";
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { useState, Suspense } from 'react';
import { type IdeaView } from '../Idea';
import CommentView, { type CommentIdeaView } from '../CommentView'
import RoomListOfCards from '../RoomList';
import type { Idea, Room, User, UserDetails } from '@prisma/client';
import SearchList from '../SearcherIdea/SearchList';
import React from 'react';
import UserCard from '../UserCard';
import { useSession } from 'next-auth/react';


enum Sections { 'ideas', 'fav', 'rooms', 'comments', 'draft', 'follow', 'following' }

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
                flex-1 cursor-pointer px-5 py-2 text-center rounded-t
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
    "& .MuiBadge-badge": {
        color: "#fff",
        backgroundColor: "#202020"
    }
}));

interface UserProps {
    user: User & { ideas: Idea[], rooms: Room[], followers?: { follower: User & { ideas: Idea[], details: UserDetails | null; } }[], following?: { following: User & { ideas: Idea[], details: UserDetails | null; } }[]; },
    subscriptionIdeas: Idea[] | undefined,
    draftIdeas: Idea[] | undefined
}

const UserTabs = ({ user, subscriptionIdeas, draftIdeas }: UserProps) => {
    const t = useTranslations('ViewUser');
    const [section, setSection] = useState<Sections>(Sections.ideas);
    const { data: session } = useSession();

   const isUser = session?.user.id;

    const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();

    const { data: commentsOfUser } = api.comment.getCommentsUser.useQuery({ userId: user?.id ?? '' });

    const followers = user.followers?.map((followerData) => followerData.follower);

    const following = user.following?.map((followingData) => followingData.following);

    return (
        <>
            <ul className="mb-10 border-t-2 border-l-2 flex list-none max-sm:flex-col gap-y-2 w-full">
                <StyledBadge className="basis-1/6 border-r-2" badgeContent={user.ideas.filter((x)=> x.state === 'PUBLISHED').length}>
                    <Tab label={t('tab.ideas')} onClick={setSection} section={section} sectionTarget={Sections.ideas} />
                </StyledBadge>
                <StyledBadge className="basis-1/6" badgeContent={user.rooms.length}>
                    <Tab label={t('tab.rooms')} onClick={setSection} section={section} sectionTarget={Sections.rooms} />
                </StyledBadge>
                <StyledBadge className="basis-1/6" badgeContent={subscriptionIdeas?.length}>
                    <Tab label={t('tab.favorites')} onClick={setSection} section={section} sectionTarget={Sections.fav} />
                </StyledBadge>
                {isUser === user.id && (
                    <StyledBadge className="basis-1/6" badgeContent={draftIdeas?.length}>
                    <Tab label={t('tab.draft')} onClick={setSection} section={section} sectionTarget={Sections.draft} />
                </StyledBadge>
                )}
                <StyledBadge className="basis-1/6" badgeContent={commentsOfUser?.length}>
                    <Tab label={t('tab.comments')} onClick={setSection} section={section} sectionTarget={Sections.comments} />
                </StyledBadge>
                <StyledBadge className="basis-1/6" badgeContent={followers?.length}>
                    <Tab label={t('tab.followers')} onClick={setSection} section={section} sectionTarget={Sections.follow} />
                </StyledBadge>
            </ul>
            <div className="w-full">
                <Suspense>
                    {section === Sections.ideas && <SearchList filteredIdeas={user.ideas.filter((x) => x.state === 'PUBLISHED') as IdeaView[]} lifeCycleGroupData={lifeCycleGroupData} />}
                    {section === Sections.rooms && <RoomListOfCards rooms={user.rooms} />}
                    {section === Sections.fav && <SearchList filteredIdeas={subscriptionIdeas as IdeaView[]} lifeCycleGroupData={lifeCycleGroupData} />}
                    {section === Sections.draft && <SearchList filteredIdeas={draftIdeas as IdeaView[]} lifeCycleGroupData={lifeCycleGroupData} />}
                    {section === Sections.comments && commentsOfUser?.map((comment) => <CommentView key={`comments-${comment.id}`} comment={comment as CommentIdeaView} />)}
                    {section === Sections.follow && (
                        <>
                            <div>
                                <StyledBadge badgeContent={followers?.length}>
                                    <div style={{ display: 'flex', alignItems: 'center', padding: "2px", fontSize: '21px' }} className='mb-5'>
                                        {t('tab.follow')}
                                    </div>
                                </StyledBadge>
                                <div className="flex flex-wrap max-sm:flex-col">
                                    {followers?.map((follower) => (
                                        <div key={follower.id} className='w-1/4 max-sm:w-full'>
                                            <UserCard key={`user-${follower.id}`} user={follower} />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <StyledBadge badgeContent={following?.length}>
                                    <div style={{ display: 'flex', alignItems: 'center', padding: "2px", fontSize: '21px' }} className='mb-5'>
                                        {t('tab.following')}
                                    </div>
                                </StyledBadge>
                                <div className="flex flex-wrap max-sm:flex-col">
                                    {following?.map((follow) => (
                                        <div key={follow.id} className='w-1/4 max-sm:w-full'>
                                            <UserCard key={`user-${follow.id}`} user={follow} />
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