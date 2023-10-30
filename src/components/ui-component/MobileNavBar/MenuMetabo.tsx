import { AppBar, Box, IconButton, Toolbar, Typography } from '@mui/material';
import React, { useState } from 'react';
import Link from 'next/link';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { ListMenu } from '@/layout/Header/MenuList/MetaboMenu';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const MenuListMovileMetabo = () => {
  const [open, setOpen] = useState(false);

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
                  {'MetaBo'}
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
        <div>
          {ListMenu.map((menuItem) => (
            <div key={menuItem.name} className="my-9">
              <Link href={menuItem.url} className="text-gray-500 hover:text-white">
                <Typography>{menuItem.header}</Typography>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuListMovileMetabo;
