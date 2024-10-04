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

type UserDetails = {
  firstLastName?: string | null;
  secondLastName?: string | null;
  firstName?: string | null;
  image?: string | null;
};

type Cities = {
  name?: string | null;
};

type Countries = {
  name?: string | null;
};

type User = {
  id: string;
  name?: string | null;
  image?: string | null;
  createdAt: Date;
};

export type userOnLyNames = User & {
  details?: (UserDetails & { cities?: (Cities & { Countries?: Countries | null }) | null }) | null;
};

export interface UserCardProps {
  user: userOnLyNames;
  meUser?: boolean;
  idRoom?: string;
  checkPermissionAd?: boolean;
  refetch: () => Promise<void>;
  settings: EdgeConfig;
}

const CardUserRoom = ({
  user,
  meUser = false,
  idRoom,
  checkPermissionAd,
  settings,
  refetch,
  sendNotifications
}: UserCardProps & WithNotificationProps) => {
  const t = useTranslations('ListUser');
  const langUser = useUserLanguage();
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
          sendNotifications();
          refetch().catch((err) => console.log(err));
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const imageUser = user.details?.image ?? user.image;

  return (
    <>
      <div className="relative rounded border-2 bg-white px-3 py-8 hover:shadow-md">
        <Link href={`../../users/${user.id}/view`}>
          <div>
            <NameWithInitial
              image={imageUser}
              classSize={`${!imageUser ? 'py-3 px-5' : ''} w-16 h-16 text-2xl text-3xl`}
              classNameForName=" text-base absolute top-3 left-24 w-40 pt-1 truncate ..."
              name={NameUser(user, settings)}
              key={`user-${user.id}`}
            />
            <div className="label-text-xs absolute left-24 top-12 text-primary">
              {`${t('member-date')}: ${DateTimeFormat(new Date(user.createdAt as unknown as number), langUser[1], 'medium', true)}`}
              <p className="label-text-xs text-black">{user.details?.cities?.Countries?.name}</p>
            </div>
          </div>
        </Link>
        <hr className="absolute left-24 top-16 mt-6 w-1/2" />
        <div className="">
          {checkPermissionAd ? (
            <>
              <Divider className="mt-2" />
              <Button
                variant="outlined"
                color="error"
                className="mt-5 w-full"
                startIcon={<DeleteIcon />}
                onClick={() => updateLeaveRoom(true)}
              >
                {meUser ? t('buttonMeUserRoom') : t('buttonDeleteRoom')}
              </Button>
            </>
          ) : (
            meUser && (
              <Button variant="outlined" color="error" className="mt-5 w-full" startIcon={<DeleteIcon />} onClick={() => updateLeaveRoom()}>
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
