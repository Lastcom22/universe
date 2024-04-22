/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { env } from '@/env.mjs';
import { type NavItemType } from '@/types';
import items from './data/idea-menu.json';

type clientCustom = 'universe_sgs' | 'universe_PackagingInnovationHub' | 'universe_uc3m' | 'universe_hackia' | 'universe_repsol';

const client = env.NEXT_PUBLIC_CONFIG_CLIENT;
const menuCustom: clientCustom[] = ['universe_sgs', 'universe_PackagingInnovationHub', 'universe_uc3m', 'universe_hackia', 'universe_repsol'];
const isClientCustom = menuCustom.includes(client as clientCustom);

const childrenMenu = isClientCustom ? items[client as clientCustom] : items.default;

const pages: NavItemType = {
  id: 'menu',
  type: 'group',
  children: childrenMenu
};
export default pages;
