import { useEffect, useRef, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Avatar, ClickAwayListener, Collapse, List, ListItemButton, ListItemText, Paper, Popper, Typography } from '@mui/material';
import Link from 'next/link';
import Transitions from '@/components/ui-component/extended/Transitions';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import NotificationList from '@/components/notification/ListNotification';
import { api } from '@/utils/api';

const ProfileSection = () => {
  const [open, setOpen] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const { data } = useSession();

  const user = data?.user;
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

  const { data: session } = useSession();
  const { data: notificationsData, isLoading } = api.notificationUser.getByUser.useQuery({ userId: session?.user.id });
  const [notifications, notificationsCount] = isLoading ? [[], 0] : notificationsData ?? [[], 0];
  return (
    <>
      <div className="relative pt-4">
        <FontAwesomeIcon
          icon={faBell}
          className="shadow-black-400 flex cursor-pointer self-center rounded-full bg-white p-3 text-secondary shadow-lg duration-200 hover:bg-secondary hover:text-white"
          onClick={() => setOpenNotifications((prev) => !prev)}
        />
        <div className="absolute top-10 right-0">{notificationsCount}</div>
      </div>
      {notificationsCount > 0 && (
        <Collapse
          orientation="vertical"
          in={openNotifications}
          timeout="auto"
          className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4"
        >
          <NotificationList notifications={notifications} callback={() => setOpenNotifications(false)} />
        </Collapse>
      )}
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
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={`/admin`}>
                              <Typography variant="body2">Área de administración</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText primary={<Typography variant="body2">Tu área de expero</Typography>} />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={data?.user ? `/users/${data?.user.id}/view` : '#'}>
                              <Typography variant="body2">Tu perfil</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={`/users/${user?.id ?? ''}/edit`}>
                              <Typography variant="body2">Ajustes</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      <ListItemButton>
                        <ListItemText primary={<Typography variant="body2">Ayuda</Typography>} />
                      </ListItemButton>
                      <ListItemButton onClick={handleLogout}>
                        <ListItemText primary={<Typography variant="body2">Salir</Typography>} />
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
