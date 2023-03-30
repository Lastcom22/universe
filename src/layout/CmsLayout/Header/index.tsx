import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import Logo from '@/components/ui-component/Logo';
import ProfileSection from '@/layout/Header/ProfileSection';
import { MENULIST } from '@/menu-items';
import { MenuListVariant } from '../../../menu-items/index';
import { useTranslations } from 'next-intl';

const MenuList = lazy(() => import('@/layout/Header/MenuList'));

const Header = ({ empty }: { empty?: boolean }) => {
  const [open, setOpen] = useState(false);
  const t = useTranslations(`Header.cms`);

  return (
    <div className="w-full justify-items-center">
      <div className="m-auto flex w-full">
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display: 'flex'
          }}
        >
          <Box component={'span'} alignItems={'center'} justifyContent={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/admin'}>
              <Typography variant='h1' className='text-lg'>{t("logo")}</Typography>
            </Link>
          </Box>
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        {!empty && <MenuList variant={MENULIST.cms as MenuListVariant}/>}
        <Box sx={{ flexGrow: 1 }} />
        <ProfileSection />
      </div>
    </div>
  );
};

export default Header;
