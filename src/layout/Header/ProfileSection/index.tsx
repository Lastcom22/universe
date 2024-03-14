/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import { useEffect, useRef, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Avatar, Box, Button, ClickAwayListener, List, ListItemButton, ListItemText, Paper, Popper, Typography } from '@mui/material';
import Link from 'next/link';
import Transitions from '@/components/ui-component/extended/Transitions';
import WidgetNotificationList from '@/components/notification/WidgetListNotification';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { RoleName } from '@prisma/client';
import UserNotification from './UserNotifications';
import { type EdgeConfig } from '@/types/edge_config';
import { faLightbulb } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useRouter } from 'next/router';

const ProfileSection = ({ settings }: { settings: EdgeConfig }) => {
  const t = useTranslations('Header');
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  const user = session?.user;

  //settings
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';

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


 function decodeToken(encodedToken: string): string {
    // Decodifica el token desde Base64
    const decodedBase64 = Buffer.from(encodedToken, 'base64').toString('binary');
    // Convierte el texto decodificado de ISO-8859-1 a UTF-8
    const decodedUTF8 = Buffer.from(decodedBase64, 'latin1').toString('utf8');
    return decodedUTF8;
}

// Ejemplo de uso
const token = 'AF3ybHUcoA8VnZ4Fvee0ww==';
const decodedToken = decodeToken(token);
console.log(decodedToken);


  return (
    <>
      {cmsDisabled && (
        <Box sx={{ marginTop: '16px', display: { lg: 'flex', xs: 'none' } }}>
          <div className="mr-14">
            <Button
              className="bg-secondary p-2 text-xs capitalize text-white hover:bg-secondaryDark"
              onClick={() => {
                router.push('/ideas/activity-choose').catch((err) => console.log(err));
              }}
            >
              {t('menu.share_idea')}
              <FontAwesomeIcon icon={faLightbulb as IconProp} size="sm" className="ml-1" />
            </Button>
          </div>
        </Box>
      )}
      <div className="relative w-max">{user && <UserNotification id={user.id} />}</div>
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
