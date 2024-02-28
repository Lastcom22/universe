import { faGear, faUserPlus, faUserMinus } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import NameWithInitial from '../NameWithInitial';
import type { User, UserDetails, Idea } from '@prisma/client';
import ButtonCircle from '../ButtonCircle';
import ButtonCircleFollower from '../ButtonCircle/ButtonFollower';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

interface UserInfoProps {
  user: User & {
    details: UserDetails;
    followers?: { follower: User & { ideas: Idea[]; details: UserDetails | null } }[];
  };
  settings: EdgeConfig
}


const UserInfo = ({ user, settings }: UserInfoProps) => {

  //settings
  const show_complete_name = settings.login.show_complete_name_instead_of_login === 'true';
  const showLocation = settings.listings.show_locations === 'true';

  const { data: cities } = showLocation ? api.cities.getCityById.useQuery(user?.details?.id ?? '') : {data: null};
  const langUser = useUserLanguage();
  const t = useTranslations('UserInfo');

  const { data: session } = useSession();

  const following = user.followers?.map((followerData) => followerData.follower);

  const [isFollow, setIsFollow] = useState(following?.some((follower) => follower.id === session?.user.id)) ?? false;

  const isUser = user.id === session?.user.id;

  const router = useRouter();

  const saveFn = api.follows.create.useMutation();
  const deleteFollow = api.follows.delete.useMutation();
  const doSave = () => {
    const followerId = session?.user.id ?? '';
    const followingId = user.id;
    saveFn
      .mutateAsync({
        followerId,
        followingId
      })
      .then(() => {
        setIsFollow(!isFollow);
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const deleteFOllow = () => {
    const followerId = session?.user.id ?? '';
    const followingId = user.id;
    deleteFollow
      .mutateAsync({
        followerId,
        followingId
      })
      .then(() => {
        setIsFollow(!isFollow);
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const editUserUrl = (id: string) => {
    void router.push(`/users/${id}/edit`);
  };

  const imageUser = user.details?.image ?? user.image;

  return (
    <div className="flex flex-row rounded border bg-white p-5 shadow-md">
      <div className="flex w-full flex-col">
        <div className="flex w-full sm:mb-0 sm:mr-2">
          <NameWithInitial
            withInitialSize="w-auto"
            classSize={`w-20 h-20 text-3xl ${imageUser ? '' : 'py-5 px-8'}`}
            image={imageUser}
            classNameForName="w-full text-2xl px-1 ml-3 sm:ml-3"
            name={NameUser(user, show_complete_name)}
            onlyInitial={false}
            key={`user-${user.id}`}
          />
          {session && (
            <div className="flex w-12 justify-end">
              {isUser ? (
                <ButtonCircle
                  ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
                  onlyOnceClick={false}
                  ideaViewClass
                  icon={faGear as IconProp}
                  onClick={() => editUserUrl(user.id)}
                  active={false}
                />
              ) : !isFollow ? (
                <ButtonCircleFollower
                  onlyOnceClick={false}
                  icon={faUserPlus as IconProp}
                  onClick={() => doSave()}
                  active={false}
                  tooltip={t('tooltipAdd')}
                />
              ) : (
                <ButtonCircleFollower
                  onlyOnceClick={false}
                  icon={faUserMinus as IconProp}
                  onClick={() => deleteFOllow()}
                  active={true}
                  tooltip={t('tooltipDel')}
                />
              )}
            </div>
          )}
        </div>
        <div className="mx-auto flex flex-col justify-center pb-3 sm:left-auto sm:top-64 sm:-mt-9 sm:ml-24 sm:w-1/4 sm:justify-normal">
          <p className="label-text-xs text-primary max-sm:my-1">{`${t('member-date')}: ${DateTimeFormat(
            new Date(user.createdAt as unknown as number), langUser[1], 'medium'
          )}`}</p>
          {
            showLocation && <p className="label-text-xs">{cities?.name ?? ''}</p>
          }
          <Link href={user?.details?.web ?? ''} target="_blank">
            <p className="label-text-xs text-secondary max-sm:my-2">{user?.details?.web ?? ''}</p>
          </Link>
        </div>
        {user?.details?.bio && <div className="label-text-xs mt-12 w-full rounded-md bg-gray-100 p-3 sm:mt-7">{user?.details?.bio}</div>}
      </div>
    </div>
  );
};

export default UserInfo;
