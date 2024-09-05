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

  const isBpd = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';
  const defaultColor = env.NEXT_PUBLIC_HEADER_COLOR ?? '#FFFFFF';
  const backgroundColor = pickColorBasedOnBackground(defaultColor);
  const isNotCms = item.id !== 'cms';
  const colorForBpd = isBpd ? '#e8e6df' : backgroundColor;
  const finalColor = isNotCms ? colorForBpd : 'white';

  const colorHover = isNotCms && isBpd ? '#FFFFFF' : undefined;

  return (
    <>
      <List
        sx={{
          display: 'flex',
          alignItems: 'center',
          color: finalColor,
          '&:hover': {
            color: colorHover || finalColor,
          }
        }}
      >
        {items}
      </List>
    </>
  );
};

export default NavGroup;
