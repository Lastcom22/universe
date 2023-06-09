/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Typography } from '@mui/material';
import menuItems, { type MenuListVariant } from '@/menu-items/index';
import NavGroup from '@/layout/Header/MenuList/NavGroup';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import type { CmsMenuItem, CmsMenuItemTranslations, Language } from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';

type FullMenuContent = CmsMenuItemTranslations & {
    lang: Language;
  };

const formatMenuItems = (menuList: CmsMenuItem[]) => {
  return [
    {
      id: 'cms',
      type: 'group',
      children: menuList.map((item) => {
        return {
          id: item.id,
          title: item.title,
          url: item.url ?? '#',
          type: 'item'
        };
      })
    }
  ];
};

const MenuList = ({ variant }: { variant?: MenuListVariant }) => {
  const { data: menuList, isLoading } = api.cmsMenuItem.getAllMenuItems.useQuery();
  const translate = useLocalizeOrDefault();

  if (isLoading) return <Loader />;

  const menu = variant
    ? menuItems[variant]
    : formatMenuItems(menuList?.map((m) => ({ ...m, title: translate<FullMenuContent>(m).text })) ?? []);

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
