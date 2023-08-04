import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { useState } from 'react';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Link from 'next/link';


interface Props {
  list: { title: string, link: string, fields?: string, linkFields?: string }[]

}

export default function SubMenuMobile({ list }: Props) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("Header")
  return (

    <Box className={"w-full flex-1 -mx-4 -mt-16 "}>
      <AppBar position="static" color="transparent" elevation={3}>
        <Toolbar className='justify-center'>
          <IconButton size="large" edge="start" color="default" aria-label="menu" onClick={() => setOpen(!open)} >
            <FontAwesomeIcon icon={faBars as IconProp} />
          </IconButton>
        </Toolbar>
      </AppBar>
      {open && (
        <Box className={'h-screen bg-gray-100 z-10 '} >
          <List className='w-full'>
            {list.map(listItem => {
              return (

                <Link key={'href'} href={listItem.link}>
                  <ListItem key={listItem.title}>
                    <ListItemText className='text-center' primary={t(listItem.title)} />
                  </ListItem>
                </Link>
              )
            })}
            <Divider />

          </List>
        </Box>
      )}
    </Box>
  );
}

