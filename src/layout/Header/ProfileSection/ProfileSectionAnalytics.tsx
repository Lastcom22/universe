/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
import React from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import { useTranslations } from 'next-intl';
import MenuItem from '@mui/material/MenuItem';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { api } from '@/utils/api';

type options = {
  label: string;
  link: string;
  onClick?: string;
};


const ProfileAnalytics = () => {
  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);

  const { data: session } = useSession();

  const user = session?.user;

  const { data: userData } = api.users.get.useQuery({ id: session?.user.id! });

  const t = useTranslations('Analytics.Header');

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = () => {
    signOut().catch((err) => console.error(err));
  };

  const Items: options[] = [
    {
      label: t('admin'),
      link: '/admin'
    },
    {
      label: t('community'),
      link: '/'
    },
    {
      label: t('expert'),
      link: '/expert-area'
    },
    {
      label: t('out'),
      link: '0'
    }
  ];

  return (
    <Box sx={{ flexGrow: 0 }}>
      <Tooltip title="Open settings">
        <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
          <Avatar alt="Remy Sharp" src={userData?.details?.image ?? user?.image ?? ''} />
        </IconButton>
      </Tooltip>
      <Menu
        sx={{ mt: '45px' }}
        id="menu-appbar"
        anchorEl={anchorElUser}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        open={Boolean(anchorElUser)}
        onClose={handleCloseUserMenu}
      >
        {Items.map((setting, i) => (
          <MenuItem key={i} onClick={handleCloseUserMenu}>
            {setting.link === '0' ? (
              <Typography onClick={handleLogout} variant="body2">
                {setting.label}
              </Typography>
            ) : (
              <Link href={setting.link}>
                <Typography variant="body2">{setting.label}</Typography>
              </Link>
            )}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};

export default ProfileAnalytics;
