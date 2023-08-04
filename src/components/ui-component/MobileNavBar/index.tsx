import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { useState } from 'react';
import ProfileSection from '@/layout/Header/ProfileSection';
import Link from 'next/link';
import { api } from '@/utils/api';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import type { CmsMenuItemTranslations, Language } from '@prisma/client';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

function MobileNavBar() {
  const [open, setOpen] = useState(false);
  const translate = useLocalizeOrDefault();
  const { data: menuList, isLoading } = api.cmsMenuItem.getAllMenuItems.useQuery();

  if (isLoading) {
    return null;
  }
  return (
    <Box className={'p-l-0 w-full flex-1'}>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar className="flex justify-between">
          <IconButton size="large" edge="start" color="default" aria-label="menu" sx={{ mr: 2 }} onClick={() => setOpen(!open)}>
            <FontAwesomeIcon icon={faBars as IconProp} />
          </IconButton>
          <Box className={'flex drop-shadow-none'}>
            <ProfileSection />
          </Box>
        </Toolbar>
      </AppBar>
      {open && (
        <Box className={'top-18 fixed left-0 z-50 h-screen w-full bg-white'}>
          <List>
            {menuList && menuList.map((listItem) => {
              return (
                <Link key={'href'} href={listItem.url ?? ""}>
                  <ListItem key={listItem.id}>
                    <ListItemText
                      primary={translate<
                        CmsMenuItemTranslations & {
                          lang: Language;
                        }
                      >(listItem).text}
                    />
                  </ListItem>
                </Link>
              );
            })}
          </List>
        </Box>
      )}
    </Box>
  );
}

export default MobileNavBar;
MobileNavBar.messages = ['Header'];
