import type { User, Idea, UserDetails } from '@prisma/client';
import NameWithInitial from '../NameWithInitial';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { faArrowAltCircleRight } from '@fortawesome/free-solid-svg-icons';
import React, { useState } from 'react';
import { api } from '@/utils/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details: UserDetails | null;
  };
  setting: EdgeConfig;
}


const UserCard = ({ user, setting }: UserCardProps) => {
 //settings
 const langUser = useUserLanguage();
  const showCity = setting.listings.show_locations === 'true';
  const show_complete_name = setting?.login.show_complete_name_instead_of_login === 'true';


  const t = useTranslations('ListUser');

  const { data: cities } = showCity ? api.cities.getCityById.useQuery(user.details?.id ?? '') : {data: null};
  const imageUser = user.details?.image ?? user.image;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <Link href={`/users/${user.id}/view`}>
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative rounded border-2 bg-white px-3 py-8 hover:shadow-md"
        >
          <div>
            <NameWithInitial
              image={imageUser}
              classSize={`w-16 h-16 ${!imageUser ? 'py-3 px-5' : ''} text-2xl text-3xl`}
              classNameForName=" text-base absolute top-3 left-24 w-40 pt-1 truncate ..."
              name={NameUser(user, show_complete_name)}
              key={`user-${user.id}`}
            />
            <div className="label-text-xs absolute left-24 top-12 text-primary">
              {`${t('member-date')}: ${DateTimeFormat(new Date(user.createdAt as unknown as number), langUser[1], 'medium', true)}`}
            </div>
          </div>
          <hr className="absolute left-24 top-16 mt-2 w-1/2" />
          <div className="">
            {showCity && <p className="label-text-xs absolute bottom-8 left-24">{cities?.name ?? ''}</p>}
            <p className="absolute bottom-3 left-24">
              {t('ideas')}
              {user.ideas?.length ?? '0'}
            </p>
          </div>
          {isHovered && (
            <div className="absolute left-0 right-0 top-0 z-10 h-5 bg-secondary pl-3 transition-opacity">
              <div className="flex justify-between">
                <p className="text-white">
                  {user.totalKarma ?? '0'} {t('karma')}
                </p>
                <FontAwesomeIcon icon={faArrowAltCircleRight as IconProp} className="mr-2 mt-0.5 text-white hover:cursor-pointer" />
              </div>
            </div>
          )}
        </div>
      </Link>
    </>
  );
};

export default UserCard;
