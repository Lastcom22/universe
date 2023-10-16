import type { User, Idea, UserDetails, Cities, Countries } from '@prisma/client';
import NameWithInitial from '../NameWithInitial';
import { Divider, Button } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import Link from 'next/link';
import React from 'react';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details?: UserDetails & { cities?: Cities & { Countries?: Countries | null } | null } | null ;
  };
  meUser?: boolean;
  idRoom?: string;
  checkPermissionAd?: boolean;
  refetch: () => Promise<void>
}

const CardUserRoom = ({ user, meUser = false, idRoom, checkPermissionAd, refetch, sendNotifications }: UserCardProps & WithNotificationProps) => {
  const t = useTranslations('ListUser');
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
  const leaveRoom = api.room.leaveRoom.useMutation();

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

  return (
    <>
      <div className="relative rounded border-2 bg-white py-8 px-3 hover:shadow-md">
        <Link href={`../../users/${user.id}/view`}>
          <div>
            <NameWithInitial
              classSize="w-16 h-16 py-3 px-5 text-2xl text-3xl"
              classNameForName=" text-base absolute top-3 left-24 w-40 pt-1 truncate ..."
              name={user.name ?? ''}
              key={`user-${user.id}`}
            />
            <div className="label-text-xs absolute top-12 left-24 text-primary">
              {`${t('member-date')}: ${formatter.format(new Date(user.createdAt as unknown as number))}`}
            </div>
          </div>
        </Link>
        <hr className="absolute left-24 top-16 mt-2 w-1/2" />
        <div className="">
          <p className="label-text-xs absolute bottom-8 left-24">{user.details?.cities?.Countries?.name}</p>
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