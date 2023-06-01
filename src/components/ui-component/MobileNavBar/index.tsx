import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { useState } from 'react';
import ProfileSection from '@/layout/Header/ProfileSection';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Link from 'next/link';


interface Props {
  list: { title: string, link: string, fields: string,linkFields:string }[]
  
}



export default function ButtonAppBar({ list }: Props) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("Header")
  return (

    <Box className={"w-full flex-1 p-l-0"}>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar className='flex justify-between'>
          <IconButton size="large" edge="start" color="default" aria-label="menu" sx={{ mr: 2 }} onClick={() => setOpen(!open)} >
            <FontAwesomeIcon icon={faBars} />
          </IconButton>
          <Box className={"flex drop-shadow-none"}>
            <ProfileSection />
          </Box>
        </Toolbar>
      </AppBar>

      {/* lista oculta en pricipio */}
      {open && (
        <Box className={'h-screen w-full bg-white fixed top-16 left-0'} >
          <List>
            {list.map(listItem => {
              return (
                
                  <Link href={listItem.link}>
                    <ListItem key={listItem.title}>
                      <ListItemText primary={t(listItem.title)} />
                    </ListItem>
                  </Link>
              )
            })}
            <Divider/>
            {list.map(listFields =>{
              return(
                <>
                <Link href={listFields.linkFields}>
                    <ListItem>
                      <ListItemText primary={listFields.fields} />
                    </ListItem>
                  </Link>
                </>
              )
            })}
          </List>



        </Box>
      )}
    </Box>
  );
}
