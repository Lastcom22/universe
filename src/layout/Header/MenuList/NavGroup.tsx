import { type NavItemType } from '@/types';
import { List, Typography } from '@mui/material';
import NavItem from '@/layout/Header/MenuList/NavItem';
import NavCollapse from '@/layout/Header/MenuList/NavCollapse';
import { pickColorBasedOnBackground } from '@/utils/color';
import { env } from '@/env.mjs';

interface NavGroupProps {
  item: NavItemType;
  level?: number;
}
const NavGroup = ({ item, level }: NavGroupProps) => {
  const items = item.children?.map((menu) => {
    if (menu.type === 'item') {
      return <NavItem key={menu.id} item={menu} level={level ?? 1} parentId={item.id ?? ''} />;
    } else if (menu.type === 'collapse') {
      return <NavCollapse key={menu.id} menu={menu} level={(level ?? 1) + 1} parentId={item.id ?? ''} />;
    }
    return (
      <Typography key={item.id} variant="h6" color="error" align="center">
        Menu Items Error
      </Typography>
    );
  });

  return (
    <>
      <List
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 1,
          my: 0.5,
          mr: 1,
          color: item.id !== 'cms' ? pickColorBasedOnBackground(env.NEXT_PUBLIC_HEADER_COLOR ?? '#FFFFFF') : 'white'
        }}
        
      >
        {items}
      </List>
    </>
  );
};

export default NavGroup;
