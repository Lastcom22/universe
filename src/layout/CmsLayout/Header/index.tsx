import { Box, Typography } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import { MENULIST } from '@/menu-items';
import { type MenuListVariant } from '@/menu-items/index';
import { useTranslations } from 'next-intl';
import MobileNavBarCMS from '@/components/ui-component/MobileNavBar/MenuCms';
import { type EdgeConfig } from '@/types/edge_config';

const MenuList = lazy(() => import('@/layout/Header/MenuList'));

const Header = ({ empty, settings }: { empty?: boolean; settings: EdgeConfig }) => {
  const t = useTranslations(`Header`);

  return (
    <div className="w-full max-sm:text-black">
      <div className="m-auto flex w-full">
        <Box sx={{ display: { xs: 'flex', lg: 'none' }, width: '10000vw', padding: 0 }}>
          <MobileNavBarCMS settings={settings} />
        </Box>
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display: 'flex'
          }}
        >
          <Box component={'span'} alignItems={'center'} justifyContent={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/admin'}>
              <Typography variant="h1" className="text-lg">
                {t('cms.logo')}
              </Typography>
            </Link>
          </Box>
        </Box>

        <Box sx={{ display: { lg: 'flex', xs: 'none' }, marginLeft: '30px', textTransform: 'capitalize' }}>
          {!empty && <MenuList variant={MENULIST.cms as MenuListVariant} settings={settings} />}
        </Box>
      </div>
    </div>
  );
};

export default Header;
