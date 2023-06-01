/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import { useEffect, useRef, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Avatar, ClickAwayListener, List, ListItemButton, ListItemText, Paper, Popper, Typography } from '@mui/material';
import Link from 'next/link';
import Transitions from '@/components/ui-component/extended/Transitions';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';

const ProfileSection = () => {
  const t = useTranslations(`Header.ProfileSection`);
  const [open, setOpen] = useState(false);
  const { data } = useSession();

  const user = data?.user;

  const { data: userData } = api.users.get.useQuery({ id: data?.user.id! });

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

  return (
    <>
    <FontAwesomeIcon icon={faBell} className='flex cursor-pointer self-center text-secondary bg-white shadow-lg shadow-black-400 rounded-full p-3 hover:bg-secondary hover:text-white duration-200'/>
      <Avatar
        src={user?.image ?? ''}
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
        className='flex self-center'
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
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={`/admin`}>
                              <Typography variant="body2">{t('admin-area')}</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      { (userData?.categories.length ?? 0) > 0 &&
                      <ListItemButton>
                        <Link href={`/expert-area`}>
                          <ListItemText primary={<Typography variant="body2">{t('expert-area')}</Typography>} />
                        </Link>
                      </ListItemButton>
                      }
                      <ListItemButton>
                        <ListItemText primary={<Link href={data?.user ? `/users/${data?.user.id}/view` : '#'}><Typography variant="body2">{t('profile')}</Typography></Link>} />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={`/users/${user?.id ?? ''}/edit`}>
                              <Typography variant="body2">{t('settings')}</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText primary={<Typography variant="body2">{t('help')}</Typography>} />
                      </ListItemButton>
                      <ListItemButton onClick={handleLogout}>
                        <ListItemText primary={<Typography variant="body2">{t('exit')}</Typography>} />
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
