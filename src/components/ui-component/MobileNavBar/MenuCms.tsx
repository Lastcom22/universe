import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { ListItem, Typography, ListItemText, List, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { useState } from 'react';
import Link from 'next/link';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import pages from '@/menu-items/cms-menu';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useSession } from 'next-auth/react';
import { type NavItemType } from '@/types';
import userHasPermission from '@/menu-items/cms-menu-permissionUtils';
import { type EdgeConfig } from '@/types/edge_config';

function MobileNavBarCMS({ settings }: { settings: EdgeConfig }) {
  const [open, setOpen] = useState(false);
  const t = useTranslations(`Header`);
  const { data: sessionData } = useSession();

  //settings
  const roomDisabled = settings?.rooms.disabled === 'true';
  const expert_area_disabled = settings.features_activation.expert_area_disabled === 'true';

  const userRole = sessionData?.user.role?.name;

  const filteredLinks = pages.children?.filter((link: NavItemType) => {
    if ((link.id === 'room' && roomDisabled) || (link.id === 'expert-area' && expert_area_disabled)) {
      return false;
    }
    return userHasPermission(link.id, userRole);
  });

  return (
    <div className="p-l-0 w-full flex-1">
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar className="flex justify-between">
          <Box
            sx={{
              width: 228,
              display: 'flex'
            }}
          >
            <Box component={'span'} alignItems={'center'} sx={{ display: { xs: 'flex' }, flexGrow: 1 }}>
              <Link href={'/admin'}>
                <Typography variant="h1" className="text-lg text-white">
                  {t('cms.logo')}
                </Typography>
              </Link>
            </Box>
          </Box>
          <Box>
            <IconButton size="large" edge="start" color="default" aria-label="menu" sx={{ ml: 2 }} onClick={() => setOpen(!open)}>
              <FontAwesomeIcon icon={faBars as IconProp} size="xs" className="text-white" />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      {open && (
        <Box className={'top-18 fixed left-0 z-50 h-auto w-full bg-white '} style={{ maxHeight: '600px', overflowY: 'auto' }}>
          <List>
            {filteredLinks &&
              filteredLinks?.map((listItem, index) =>
                listItem.type === 'collapse' ? (
                  <Accordion className="shadow-none" key={index}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1a-content" id="panel1a-header">
                      <Typography>{listItem.title}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      {listItem.children?.map((col, colIndex) => (
                        <Link key={colIndex} href={col.url ?? ''} onClick={() => setOpen(false)}>
                          <ListItem key={colIndex}>
                            <ListItemText primary={col.title} />
                          </ListItem>
                        </Link>
                      ))}
                    </AccordionDetails>
                  </Accordion>
                ) : (
                  <Link key={index} href={listItem.url ?? ''} onClick={() => setOpen(false)}>
                    <ListItem key={index}>
                      <ListItemText primary={listItem.title} />
                    </ListItem>
                  </Link>
                )
              )}
          </List>
        </Box>
      )}
    </div>
  );
}

export default MobileNavBarCMS;
MobileNavBarCMS.messages = ['Header'];
