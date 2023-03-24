import withCmsMenu from './with-cms-menu';
import cmsMenu from './cms-menu';
import ideaMenu from './idea-menu'
import type { NavItemType } from '@/types';
export const MENULIST = {
  cms: 'cms',
  default: 'default'
};
export type MenuListVariant = keyof typeof MENULIST;

const menuItems: {[key in MenuListVariant]: NavItemType[]} = {
  default: [ withCmsMenu ],
  cms: [ cmsMenu ]
};

export default menuItems;
