import { useState } from 'react';
import { Box } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import Logo from '../../components/ui-component/Logo';
import ProfileSection from './ProfileSection';

const MenuList = lazy(() => import('./MenuList'));

const Header = ({ empty, unauthorized}: { empty?: boolean, unauthorized?:boolean }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full justify-items-center">
      <div className="m-auto flex w-full max-w-6xl">
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display: 'flex'
          }}
        >
          <Box component={'span'} alignItems={'center'} justifyContent={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/'}>
              <Logo />
            </Link>
          </Box>
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        {!empty && <MenuList />}
        <Box sx={{ flexGrow: 1 }} />
        {!unauthorized && <ProfileSection />}
      </div>
    </div>
  );
};

export default Header;
