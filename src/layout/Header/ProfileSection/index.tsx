/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import { useEffect, useRef, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import {
  Avatar,
  ClickAwayListener,
  Badge,
  type BadgeProps,
  Collapse,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Popper,
  Typography
} from '@mui/material';
import Link from 'next/link';
import Transitions from '@/components/ui-component/extended/Transitions';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import WidgetNotificationList from '@/components/notification/WidgetListNotification';
import { useTranslations } from 'next-intl';
//import { type NotificationUser } from '@prisma/client';// delete
import { api } from '@/utils/api';
import styled from '@emotion/styled';
import { RoleName } from '@prisma/client';

const StyledBadge = styled(Badge)<BadgeProps>(() => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#ce3e13',
    height: '20px',
    width: '10px',
    fontSize: '11px'
  }
}));

const ProfileSection = () => {
  const t = useTranslations('Header');
  const [open, setOpen] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const { data: session } = useSession();

  const user = session?.user;

  const { data: userData } = api.users.get.useQuery({ id: session?.user.id! });

  /**
   * anchorRef is used on different components and specifying one type leads to other components throwing an error
   * */
  const anchorRef = useRef<HTMLDivElement>(null);
  const handleLogout = () => {
    signOut().catch((err) => console.error(err));
  };

  const handleClose = (event: React.MouseEvent<HTMLDivElement> | MouseEvent | TouchEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as Node)) {
      return;
    }
    setOpen(false);
  };
  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };
  const prevOpen = useRef(open);

  useEffect(() => {
    if (prevOpen.current === true && open === false) {
      anchorRef.current?.focus();
    }
    prevOpen.current = open;
  }, [open]);

  const { data: notificationsData, isLoading, refetch } = api.notificationUser.getByUser.useQuery({ userId: session?.user.id });
  const [notifications, notificationsCount] = isLoading ? [[], 0] : notificationsData?.length ? notificationsData : [[], 0];

  const OnclickNotifications = () => {
    setOpenNotifications((prev) => !prev);
    refetch().catch((err) => {
      console.error(err);
    });
  };

  return (
    <>
      <div className="relative w-max">
        <div className="absolute bottom-2 right-0 pr-2 pt-4 sm:top-0">
          <StyledBadge badgeContent={notificationsCount} color="primary" overlap="circular">
            <FontAwesomeIcon
              icon={faBell as IconProp}
              className="flex h-5 w-5 cursor-pointer self-center rounded-full bg-white p-2 text-secondary duration-200 hover:bg-secondary hover:text-white"
              onClick={OnclickNotifications}
              size="lg"
            />
          </StyledBadge>
          <>
            <Collapse
              orientation="vertical"
              in={openNotifications}
              timeout="auto"
              className="right-30 -translate-x-50 absolute -left-40 my-4 cursor-pointer rounded border-2 bg-white px-4 py-1 sm:-right-40 sm:-translate-x-40"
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
      </div>
      <Avatar
        src={userData?.details?.image ?? user?.image ?? ''}
        sx={{
          margin: '8px 0 8px 8px !important',
          cursor: 'pointer',
          borderRadius: '27px',
          transition: 'all .2s ease-in-out'
        }}
        ref={anchorRef}
        aria-controls={open ? 'menu-list-grow' : undefined}
        aria-haspopup="true"
        color="inherit"
        onClick={handleToggle}
        className="self-center"
      />
      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 14]
            }
          }
        ]}
      >
        {({ TransitionProps }) => (
          <ClickAwayListener onClickAway={handleClose}>
            <Transitions in={open} {...TransitionProps}>
              <Paper>
                {open && (
                  <>
                    <List>
                      {session?.user.role?.name !== RoleName.USER && (
                        <>
                          <ListItemButton>
                            <ListItemText
                              primary={
                                <Link href={`/admin`}>
                                  <Typography variant="body2">{t('ProfileSection.admin-area')}</Typography>
                                </Link>
                              }
                            />
                          </ListItemButton>
                          <ListItemButton>
                            <ListItemText
                              primary={
                                <Link href={`/metabo`}>
                                  <Typography variant="body2">{t('ProfileSection.metabo')}</Typography>
                                </Link>
                              }
                            />
                          </ListItemButton>
                        </>
                      )}

                      {session?.user.role?.name === RoleName.ADMIN && (
                        <>
                          <ListItemButton>
                            <ListItemText
                              primary={
                                <Link href={`/analytics`}>
                                  <Typography variant="body2">{t('ProfileSection.analytics')}</Typography>
                                </Link>
                              }
                            />
                          </ListItemButton>
                        </>
                      )}

                      {((userData?.categories.length ?? 0) > 0 || (userData?.contests.length ?? 0) > 0) && (
                        <ListItemButton>
                          <Link href={`/expert-area`}>
                            <ListItemText primary={<Typography variant="body2">{t('ProfileSection.expert-area')}</Typography>} />
                          </Link>
                        </ListItemButton>
                      )}
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={session?.user ? `/users/${session?.user.id}/view` : '#'}>
                              <Typography variant="body2">{t('ProfileSection.profile')}</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={`/users/${user?.id ?? ''}/edit`}>
                              <Typography variant="body2">{t('ProfileSection.settings')}</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText primary={<Typography variant="body2">{t('ProfileSection.help')}</Typography>} />
                      </ListItemButton>
                      <ListItemButton onClick={handleLogout}>
                        <ListItemText primary={<Typography variant="body2">{t('ProfileSection.exit')}</Typography>} />
                      </ListItemButton>
                    </List>
                  </>
                )}
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>
    </>
  );
};

export default ProfileSection;
ProfileSection.messages = ['Header', ...WidgetNotificationList.messages];
