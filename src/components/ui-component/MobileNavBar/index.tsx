import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { ListItem, Typography, ListItemText, List, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/utils/api';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Logo from '../Logo';
import { useRouter } from 'next/router';
import pages from '@/menu-items/idea-menu';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { type FullMenuContent, formatMenuItems } from '@/layout/Header/MenuList';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';

function MobileNavBar({ unauthorized, settings }: { unauthorized?: boolean; settings: EdgeConfig }) {
  const t = useTranslations('Header.menu');

  const { data: session } = useSession();

  const user = session?.user;

  //settings
  const roomDisabled = settings?.rooms.disabled === 'true';
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';

  const ProfileSection = user
    ? dynamic(() => import('@/layout/Header/ProfileSection'))
    : dynamic(() => import('@/layout/Header/ProfileSection/PublicProfile'));

  const [open, setOpen] = useState(false);
  const translate = useLocalizeOrDefault();
  const { data: menuList, isLoading } = api.cmsMenuItem.getAllMenuItems.useQuery();
  const router = useRouter();
  const [menuIdeation, setMenuideation] = useState<boolean>(false);

  const filteredLinks = [
    {
      ...pages,
      children: [
        ...(pages.children?.filter((link) => !((link.id === 'room' && roomDisabled) || link.id === 'how-it-works')) || []),
        ...(cmsDisabled
          ? formatMenuItems(
              menuList
                ?.filter((p) => !p.parentId)
                .map((m) => ({
                  ...m,
                  title: translate<FullMenuContent>(m).text,
                  children: m.children.map((ch) => ({
                    ...ch,
                    title: translate<FullMenuContent>(ch).text
                  }))
                })) ?? []
            )?.flatMap((item) => item.children || []) || []
          : [])
      ]
    }
  ];

  useEffect(() => {
    const isTrue = pages.children?.find((x) => x.url === router.pathname || router.asPath === '/ideation');
    setMenuideation(isTrue ? true : false);
  }, [router]);

  if (isLoading) {
    return null;
  }

  const menu = cmsDisabled
    ? filteredLinks
    : formatMenuItems(
        menuList
          ?.filter((p) => !p.parentId)
          .map((m) => ({
            ...m,
            title: translate<FullMenuContent>(m).text,
            children: m.children.map((ch) => ({
              ...ch,
              title: translate<FullMenuContent>(ch).text
            }))
          })) ?? []
      );

  return (
    <div className="p-l-0 w-full flex-1">
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar className="flex justify-between">
          <Box component={'span'} alignItems={'center'} sx={{ display: { xs: 'flex' }, flexGrow: 1 }}>
            <Link href={'/'} className="w-2/4">
              <Logo />
            </Link>
          </Box>
          <Box sx={{ display: { xs: 'flex' }, marginLeft: { lg: 19, xs: 0 } }}>
            {!unauthorized && <ProfileSection settings={settings} />}
          </Box>
          <Box>
            <IconButton size="large" edge="start" color="default" aria-label="menu" sx={{ ml: 2 }} onClick={() => setOpen(!open)}>
              <FontAwesomeIcon icon={faBars as IconProp} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      {open && (
        <Box className={'top-18 fixed left-0 z-50 h-auto w-full bg-white'}>
          <List>
            {menu[0] && (
              <>
                {menu[0]?.children?.map((listItem) => {
                  return (
                    <React.Fragment key={listItem.id}>
                      {listItem.type === 'collapse' ? (
                        <Accordion className="shadow-none">
                          <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel1a-content" id="panel1a-header">
                            <Typography>{listItem.title}</Typography>
                          </AccordionSummary>
                          <AccordionDetails>
                            {listItem.children?.map((col, colIndex) => (
                              <Link key={colIndex} href={col.url ?? ''} onClick={() => setOpen(false)}>
                                <ListItem>
                                  <ListItemText primary={col.title} />
                                </ListItem>
                              </Link>
                            ))}
                          </AccordionDetails>
                        </Accordion>
                      ) : listItem.url === '/ideation' && menuIdeation && !cmsDisabled ? (
                        <>
                          <div className="h-1 w-full bg-secondary"></div>
                          <Link href={listItem.url ?? ''} onClick={() => setOpen(false)}>
                            <ListItem>
                              <ListItemText primary={listItem.title} />
                            </ListItem>
                          </Link>
                          {filteredLinks[0]?.children?.map((x) => (
                            <Link key={x.id ?? 'k'} href={x.url ?? ''} onClick={() => setOpen(false)}>
                              <ListItem className="ml-4">
                                <ListItemText primary={t(x.id)} />
                              </ListItem>
                            </Link>
                          ))}
                        </>
                      ) : (
                        <Link href={listItem.url ?? ''} onClick={() => setOpen(false)}>
                          <ListItem>
                            <ListItemText primary={listItem.title} />
                          </ListItem>
                        </Link>
                      )}
                    </React.Fragment>
                  );
                })}
              </>
            )}
          </List>
        </Box>
      )}
    </div>
  );
}

export default MobileNavBar;
MobileNavBar.messages = ['Header'];
