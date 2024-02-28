import type { User, Idea, UserDetails, Cities, Countries } from '@prisma/client';
import NameWithInitial from '../NameWithInitial';
import { Divider, Button } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import Link from 'next/link';
import React from 'react';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details?: UserDetails & { cities?: Cities & { Countries?: Countries | null } | null } | null ;
  };
  meUser?: boolean;
  idRoom?: string;
  checkPermissionAd?: boolean;
  refetch: () => Promise<void>
  settings: EdgeConfig;
}

const CardUserRoom = ({ user, meUser = false, idRoom, checkPermissionAd, settings, refetch, sendNotifications }: UserCardProps & WithNotificationProps) => {
  const t = useTranslations('ListUser');
  const langUser = useUserLanguage();
  const leaveRoom = api.room.leaveRoom.useMutation();

  //settings 
  const show_complete_name = settings?.login.show_complete_name_instead_of_login === 'true';

  const updateLeaveRoom = (expelled?: boolean) => {
    const confirmed = window.confirm(t('confirm'));

    if (confirmed) {
      leaveRoom
        .mutateAsync({
          id: idRoom ?? '',
          user: user.id ?? '',
          expelled: expelled
        })
        .then(() => {
          sendNotifications()
          refetch().catch((err)=> console.log(err))})
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const imageUser = user.details?.image ?? user.image;

  return (
    <>
      <div className="relative rounded border-2 bg-white py-8 px-3 hover:shadow-md">
        <Link href={`../../users/${user.id}/view`}>
          <div>
            <NameWithInitial
              image={imageUser}
              classSize={`${!imageUser ? 'py-3 px-5': ''} w-16 h-16 text-2xl text-3xl`}
              classNameForName=" text-base absolute top-3 left-24 w-40 pt-1 truncate ..."
              name={NameUser(user, show_complete_name)}
              key={`user-${user.id}`}
            />
            <div className="label-text-xs absolute top-12 left-24 text-primary">
              {`${t('member-date')}: ${DateTimeFormat(new Date(user.createdAt as unknown as number), langUser[1], 'medium', true )}`}
              <p className="label-text-xs text-black">{user.details?.cities?.Countries?.name}</p>
            </div>
          </div>
        </Link>
        <hr className="absolute left-24 top-16 mt-6 w-1/2" />
        <div className="">
          {checkPermissionAd ? (
            <>
              <Divider className="mt-2" />
              <Button variant="outlined" color="error" className="mt-5 w-full" startIcon={<DeleteIcon />} onClick={()=>updateLeaveRoom(true)}>
                {meUser ? t('buttonMeUserRoom') : t('buttonDeleteRoom')}
              </Button>
            </>
          ) : (
            meUser && (
              <Button variant="outlined" color="error" className="mt-5 w-full" startIcon={<DeleteIcon />} onClick={()=>updateLeaveRoom()}>
              {t('buttonMeUserRoom')}
            </Button>
            )
          )}
        </div>
      </div>
    </>
  );
};

export default withNotification(CardUserRoom);