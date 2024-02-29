import { useEffect, useRef, useState } from 'react';
import { Avatar, ClickAwayListener, List, ListItemButton, ListItemText, Paper, Popper, Typography } from '@mui/material';
import Link from 'next/link';
import Transitions from '@/components/ui-component/extended/Transitions';
import WidgetNotificationList from '@/components/notification/WidgetListNotification';
import { useTranslations } from 'next-intl';
import { type EdgeConfig } from '@/types/edge_config';

const ProfileSectionPublic = ({ settings }: { settings: EdgeConfig }) => {
  //settings
  const optionRegister = settings.login.require_register === 'true';

  const t = useTranslations('Header');
  const [open, setOpen] = useState(false);

  const anchorRef = useRef<HTMLDivElement>(null);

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
      <Avatar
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
                            <Link href={`/login`}>
                              <Typography variant="body2">{t('ProfileSection.login')}</Typography>
                            </Link>
                          }
                        />
                      </ListItemButton>
                      {optionRegister && (
                        <ListItemButton>
                          <ListItemText
                            primary={
                              <Link href={`/users/sign_up`}>
                                <Typography variant="body2">{t('ProfileSection.register')}</Typography>
                              </Link>
                            }
                          />
                        </ListItemButton>
                      )}
                      <ListItemButton>
                        <ListItemText
                          primary={
                            <Link href={`/help`}>
                              <Typography variant="body2">{t('ProfileSection.help')}</Typography>
                            </Link>
                          }
                        />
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

export default ProfileSectionPublic;
ProfileSectionPublic.messages = ['Header', ...WidgetNotificationList.messages];
