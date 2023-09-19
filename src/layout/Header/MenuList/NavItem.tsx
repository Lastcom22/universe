/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react/display-name */
import type { LinkTarget, NavItemType } from '@/types';
import { ListItemButton, ListItemText, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLink } from '@fortawesome/free-solid-svg-icons';
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

interface NavItemProps {
  item: NavItemType;
  level: number;
  parentId: string;
}
const NavItem = ({ item, parentId }: NavItemProps) => {
  const t = useTranslations(`Header.${parentId}`);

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
      <ListItemButton {...listItemProps} disabled={item.disabled}>
        <ListItemText
          primary={
            <Typography variant={isSelected ? 'h5' : 'body1'} color="inherit" sx={{
              textTransform: 'capitalize'
            }}>
              {item.title}
              {item.title === 'portal' && (<FontAwesomeIcon icon={faExternalLink as IconProp} size="xs" />)}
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
