import { Typography } from '@mui/material';
import React from 'react';
import Link from 'next/link';

type menu = {
  name: string;
  header: string;
  url: string;
};

export const ListMenu: menu[] = [
  {
    name: 'accounts',
    header: 'Accounts',
    url: '/metabo/accounts'
  },
  {
    name: 'sibling_accounts',
    header: 'Sibling Accounts',
    url: 'metabo/sibling_accounts'
  },
  {
    name: 'oauth_applications',
    header: 'Oauth Applications',
    url: '/metabo/oauth/applications'
  },
  {
    name: 'duplicates',
    header: 'Duplicates',
    url: '/metabo/duplicate'
  },
  {
    name: 'spi',
    header: 'Spi',
    url: '/metabo/spi'
  },
  {
    name: 'web',
    header: 'Web',
    url: '/'
  },
  {
    name: 'logout',
    header: 'Logout',
    url: ''
  }
];

const MenuListMetabo = () => {
  return (
    <div className="flex space-x-9">
      {ListMenu.map((menuItem) => (
        <Link key={menuItem.name} href={menuItem.url} className="text-gray-500 hover:text-white">
          <Typography>{menuItem.header}</Typography>
        </Link>
      ))}
    </div>
  );
};

export default MenuListMetabo;
