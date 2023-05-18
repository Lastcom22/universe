/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Typography } from '@mui/material';
import menuItems, { MENULIST, type MenuListVariant } from '@/menu-items/index';
import NavGroup from '@/layout/Header/MenuList/NavGroup';


const MenuList = ({ variant }: { variant?: MenuListVariant }) => {
  const menu= menuItems[variant ?? (MENULIST.default as MenuListVariant)]

  const navItems = menu.map((item) => {
    if (item.type === 'group') {
      return <NavGroup key={item.id} item={item} />;
    }
    return (
      <Typography key={item.id} variant="h6" color="error" align="center">
        Menu Items Error
      </Typography>
    );
  });
  return <>{navItems}</>;
};

export default MenuList;
