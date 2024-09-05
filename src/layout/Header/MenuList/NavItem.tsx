/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react/display-name */
import type { LinkTarget, NavItemType } from '@/types';
import { ListItemButton, ListItemText, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import { env } from '@/env.mjs';

function esCuid(id?: string) {
  const cuidRegex = /^[a-z0-9]{25}$/i;
  return cuidRegex.test(id ?? '');
}

interface NavItemProps {
  item: NavItemType;
  level: number;
  parentId: string;
}
const NavItem = ({ item, parentId }: NavItemProps) => {
  const t = useTranslations(`Header.${parentId}`);

  const istoUpperCase = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

  const isCmsOrMenuWithValidId = parentId === 'cms' || (parentId === 'menu' && !esCuid(item.id));
  const translatedText = istoUpperCase && parentId !== 'cms' ? t(item.id).toUpperCase() : t(item.id);
  const displayText = isCmsOrMenuWithValidId ? translatedText : item.title;

  const isSelected = false;
  let itemTarget: LinkTarget = '_self';
  if (item.target) {
    itemTarget = '_blank';
  }

  let listItemProps: {
    component: ForwardRefExoticComponent<RefAttributes<HTMLAnchorElement>> | string;
    href?: string;
    target?: LinkTarget;
  } = { component: forwardRef((props, ref) => <Link ref={ref} {...props} href={`${item.url!}`} target={itemTarget} />) };
  if (item?.external) {
    listItemProps = { component: 'a', href: item.url, target: itemTarget };
  }

  return (
    <>
      <ListItemButton {...listItemProps} disabled={item.disabled} className="px-2 py-1">
        <ListItemText
          primary={
            <Typography
              noWrap
              style={{ textTransform: 'none' }}
              className={`${item.title === 'LIVE' ? 'font-bold text-secondary' : ''} text-sm ${
                parentId === 'cms' ? 'flex font-bold hover:text-orange-400' : 'px-2'
              }`}
              variant={isSelected ? 'h5' : 'body1'}
            >
              {displayText}
              {item.title === 'portal' && <ArrowOutwardIcon fontSize={'inherit'} />}
            </Typography>
          }
          secondary={
            item.caption && (
              <Typography variant="caption" display={'block'} gutterBottom>
                {t(item.caption)}
              </Typography>
            )
          }
        />
      </ListItemButton>
    </>
  );
};

export default NavItem;
