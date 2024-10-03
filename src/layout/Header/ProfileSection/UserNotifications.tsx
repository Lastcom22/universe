import { env } from '@/env.mjs';
import { api } from '@/utils/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import { useState } from 'react';
import styled from '@emotion/styled';
import { Collapse, Badge, type BadgeProps } from '@mui/material';
import WidgetNotificationList from '@/components/notification/WidgetListNotification';

const StyledBadge = styled(Badge)<BadgeProps>(() => ({
  '& .MuiBadge-badge': {
    backgroundColor: env.NEXT_PUBLIC_SECONDARY,
    height: '20px',
    width: '10px',
    fontSize: '11px'
  }
}));

const UserNotification = ({ id }: { id: string }) => {
  const [openNotifications, setOpenNotifications] = useState(false);

  const { data: notificationsData, isLoading, refetch } = api.notificationUser.getByUser.useQuery({ userId: id });
  const [notifications, notificationsCount] = isLoading ? [[], 0] : notificationsData?.length ? notificationsData : [[], 0];

  const OnclickNotifications = () => {
    setOpenNotifications((prev) => !prev);
    refetch().catch((err) => {
      console.error(err);
    });
  };

  return (
    <>
      <div className="absolute bottom-2 right-0 pr-2 pt-4 sm:top-0">
        <StyledBadge badgeContent={notificationsCount} color="primary" overlap="circular">
          <FontAwesomeIcon
            icon={faBell as IconProp}
            className="flex h-5 w-5 self-center rounded-full bg-white p-2 text-secondary duration-200 hover:bg-secondary hover:text-white sm:cursor-pointer"
            onClick={OnclickNotifications}
            size="lg"
          />
        </StyledBadge>
        <>
          <Collapse
            orientation="vertical"
            in={openNotifications}
            timeout="auto"
            className="right-30 -translate-x-50 absolute -left-40 my-4 rounded border-2 bg-white px-4 py-1 max-sm:w-80 sm:-right-40 sm:-translate-x-40 sm:cursor-pointer"
          >
            <WidgetNotificationList
              notifications={notifications}
              callback={() => {
                refetch().catch((err) => {
                  console.error(err);
                });
                setOpenNotifications(false);
              }}
            />
          </Collapse>
        </>
      </div>
    </>
  );
};

export default UserNotification;
