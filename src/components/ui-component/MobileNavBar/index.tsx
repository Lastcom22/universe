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
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/utils/api';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import type { CmsMenuItemTranslations, Language } from '@prisma/client';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Logo from '../Logo';
import { useRouter } from 'next/router';
import pages from '@/menu-items/idea-menu';
import ProfileSection from '@/layout/Header/ProfileSection';

function MobileNavBar({ unauthorized }: { unauthorized?: boolean }) {
  const [open, setOpen] = useState(false);
  const translate = useLocalizeOrDefault();
  const { data: menuList, isLoading } = api.cmsMenuItem.getAllMenuItems.useQuery();
  const router = useRouter();
  const [menuIdeation, setMenuideation] = useState<boolean>(false)

  useEffect(()=>{
    const isTrue = pages.children?.find((x)=> x.url === router.pathname || router.pathname === '/ideation')
    setMenuideation(isTrue ? true : false)
  },[router])

  if (isLoading) {
    return null;
  }
  return (
    <div className='p-l-0 w-full flex-1'>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar className="flex justify-between">
          <Box component={'span'} alignItems={'center'} sx={{ display: { xs: 'flex' }, flexGrow: 1 }}>
            <Link href={'/'} className='w-2/4'>
              <Logo />
            </Link>
          </Box>
          <Box sx={{ display: { xs: 'flex' }, marginLeft: { lg: 19, xs: 0 } }}>{!unauthorized && <ProfileSection />}</Box>
          <Box>
            <IconButton size="large" edge="start" color="default" aria-label="menu" sx={{ ml: 2 }} onClick={() => setOpen(!open)}>
              <FontAwesomeIcon icon={faBars as IconProp} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar >
      {
        open && (
          <Box className={'top-18 fixed left-0 z-50 h-screen w-full bg-white'}>
            <List>
              {menuList && menuList.map((listItem) => {
                 if (listItem.url === '/ideation' && menuIdeation){
                  return (
                    <>
                    <div className="bg-red-500 h-1 w-full"></div>
                    <Link key={'href'} href={listItem.url ?? ""} onClick={()=>setOpen(false)}>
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
                    {pages.children?.map((x)=> (
                       <Link key={'href'} href={x.url ?? ""} onClick={()=>setOpen(false)}>
                       <ListItem key={x.id}>
                         <ListItemText
                           primary={x.title}
                         />
                       </ListItem>
                     </Link>
                    ))}
                    </>
                    
                  );
                 }else{
                  return (
                    <Link key={'href'} href={listItem.url ?? ""} onClick={()=>setOpen(false)}>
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
                 }
              })}
            </List>
          </Box>
        )
      }
    </div >
  );
}

export default MobileNavBar;
MobileNavBar.messages = ['Header'];
