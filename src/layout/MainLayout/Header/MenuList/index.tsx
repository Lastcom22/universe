import { Typography } from '@mui/material';
import menuItems from '../../../../menu-items/index';
import NavGroup from './NavGroup';
const MenuList = () => {
  const navItems = menuItems.items.map((item) => {
    if (item.type === 'group') {
      return <NavGroup key={item.id} item={item}/>;
    }
    return (
      <Typography key={item.id} variant="h6" color="error" align="center">
        Menu Items Error
      </Typography>
    );
  });
  return <>{navItems}</>
};

export default MenuList