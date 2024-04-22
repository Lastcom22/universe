import type { NavItemType } from '@/types';
import { Collapse, List, ListItemButton, ListItemText, Typography } from '@mui/material';
import { useState } from 'react';
import NavItem from '@/layout/Header/MenuList/NavItem';
import { useTranslations } from 'next-intl';

interface NavCollapseProps {
  menu: NavItemType;
  level: number;
  parentId: string;
}
const NavCollapse = ({ menu, level, parentId }: NavCollapseProps) => {
  const t = useTranslations(`Header.${parentId}`);
  const [open, setOpen] = useState(false);

  const menus = menu.children?.map((item) => {
    if (item.type === 'collapse') {
      return <NavCollapse key={item.id} menu={item} level={level + 1} parentId={parentId} />;
    } else if (item.type === 'item') {
      return <NavItem key={item.id} item={item} level={level + 1} parentId={parentId} />;
    } else {
      return (
        <Typography key={item.id} variant="h6" color="error" align="center">
          Menu Items Error
        </Typography>
      );
    }
  });

  return (
    <>
      <ListItemButton onClick={() => setOpen((prev) => !prev)} className='py-1 px-2'>
        <ListItemText
          primary={<Typography className={`text-sm ${parentId === 'cms' ? 'font-bold flex hover:text-orange-400' : 'px-2'}`}>{parentId === 'cms' ? t(menu.id): menu.title}</Typography>}
          secondary={
            menu.caption && (
              <Typography variant="caption" display={'block'} gutterBottom>
                {menu.caption}
              </Typography>
            )
          }
        />
        
        <Collapse in={open} timeout="auto" unmountOnExit>
          <List className='absolute bg-white text-gray-600 top-[125%] left-0 shadow-md border-2 p-0 '
            component="div"
            sx={{
              position: 'relative',
              '&:after': {
                content: "''",
                position: 'absolute',
                left: '32px',
                top: 0,
                height: '100%',
                width: '1px',
              },
                maxHeight: '500px',
                overflowY: 'auto',
            }}
          >
            {menus}
          </List>
        </Collapse>
      </ListItemButton>
    </>
  );
};

export default NavCollapse;
