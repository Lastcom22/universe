/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Typography } from '@mui/material';
import menuItems, { type MenuListVariant } from '@/menu-items/index';
import NavGroup from '@/layout/Header/MenuList/NavGroup';
import { api } from '@/utils/api';
import type { CmsMenuItem, CmsMenuItemTranslations, Language } from '@prisma/client';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { useSession } from 'next-auth/react';
import userHasPermission from '@/menu-items/cms-menu-permissionUtils';
import { type EdgeConfig } from '@/types/edge_config';
import pageMenu from '@/menu-items/idea-menu';

export type FullMenuContent = CmsMenuItemTranslations & {
  lang: Language;
};

export const formatMenuItems = (menuList: (CmsMenuItem & { children?: CmsMenuItem[] | null })[]) => {
  return [
    {
      id: 'innovacion',
      type: 'group',
      children: menuList.map((item) => {
        return {
          id: item.id,
          title: item.title,
          url: item.url ?? '#',
          type: item.children && item.children.length > 0 ? 'collapse' : 'item',
          children: item.children?.map((c) => {
            return {
              id: c.id,
              title: c.title,
              url: c.url ?? '#',
              type: 'item'
            };
          })
        };
      })
    }
  ];
};
const MenuList = ({ variant, settings }: { variant?: MenuListVariant; settings: EdgeConfig }) => {
  const { data: menuList, isLoading } = api.cmsMenuItem.getAllMenuItems.useQuery();
  const translate = useLocalizeOrDefault();
  const { data: sessionData } = useSession();
  const userRole = sessionData?.user.role?.name;

  //settings
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false' && !variant;

  const roomDisabled = settings?.rooms.disabled === 'true';
  const expertAreaDisabled = settings?.features_activation.expert_area_disabled === 'true';

  if (isLoading) return null;

  const filteredMenu = variant
    ? menuItems[variant].map((menuItem) => {
        if (menuItem.children && menuItem.children.length > 0) {
          const filteredChildren = menuItem.children.filter((child) => {
            if ((child.id === 'room' && roomDisabled) || (child.id === 'expert-area' && expertAreaDisabled)) {
              return false;
            }
            return userHasPermission(child.id, userRole);
          });
          return {
            ...menuItem,
            children: filteredChildren
          };
        }
        return menuItem;
      })
    : cmsDisabled
    ? [
        {
          ...pageMenu,
          children: [
            ...(pageMenu.children?.filter((link) => !((link.id === 'room' && roomDisabled) || link.id === 'how-it-works')) || []),
            ...(formatMenuItems(
              menuList
                ?.filter((p) => !p.parentId)
                .map((m) => ({
                  ...m,
                  title: translate<FullMenuContent>(m).text,
                  children: m.children.map((ch) => ({
                    ...ch,
                    title: translate<FullMenuContent>(ch).text
                  }))
                })) ?? []
            )?.flatMap((item) => item.children || []) || [])
          ]
        }
      ]
    : formatMenuItems(
        menuList
          ?.filter((p) => !p.parentId)
          .map((m) => ({
            ...m,
            title: translate<FullMenuContent>(m).text,
            children: m.children.map((ch) => ({
              ...ch,
              title: translate<FullMenuContent>(ch).text
            }))
          })) ?? []
      );

  const navItems = filteredMenu?.map((item) => {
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
