import type { NavItemType } from '@/types';
import { List, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import NavItem from './NavItem';

interface NavGroupProps {
  item: NavItemType;
}
const NavGroup = ({ item }: NavGroupProps) => {
  const { pathname } = useRouter();

  const items = item.children?.map((menu) => {
	
    if (menu.type === 'item') {
      return <NavItem key={menu.id} item={menu} level={1} parentId={item.id!} />;
    }
    return (
      <Typography key={item.id} variant="h6" color="error" align="center">
        Menu Items Error
      </Typography>
    );
  });


  return (
    <>
      <List sx={{
		display: 'flex',
		alignItems: 'center',
		p: 1,
		my: 0.5,
		mr: 1,
	  }}>{items}</List>
    </>
  );
};

export default NavGroup;
