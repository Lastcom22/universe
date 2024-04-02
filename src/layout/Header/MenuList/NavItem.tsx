/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react/display-name */
import type { LinkTarget, NavItemType } from '@/types';
import { ListItemButton, ListItemText, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';

interface NavItemProps {
  item: NavItemType;
  level: number;
  parentId: string;
}
const NavItem = ({ item, parentId }: NavItemProps) => {
  const t = useTranslations(`Header.${parentId}`);

  const cuidRegex = /^[a-z0-9]{25}$/i;

  function esCuid(id?: string) {
    return cuidRegex.test(id ?? '');
  }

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
      <ListItemButton {...listItemProps} disabled={item.disabled} className="py-1 px-2">
        <ListItemText
          primary={
            <Typography
              noWrap
              style={{ textTransform: 'none' }}
              className={`${item.title === 'LIVE' ? 'font-bold text-secondary' : ''} text-sm ${parentId === 'cms' ? 'font-bold flex hover:text-orange-400' : 'px-2'}`}
              variant={isSelected ? 'h5' : 'body1'}
            >
              {parentId === 'cms' || (parentId === 'menu' && !esCuid(item.id)) ? t(item.id) : item.title}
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
