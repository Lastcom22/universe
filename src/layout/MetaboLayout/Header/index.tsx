import { Box, Typography } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import MenuListMovileMetabo from '@/components/ui-component/MobileNavBar/MenuMetabo';


const MenuListMetabo = lazy(() => import('@/layout/Header/MenuList/MetaboMenu'));

const Header = ({ empty }: { empty?: boolean }) => {

  return (
    <div className="w-full max-sm:text-black">
      <div className="m-auto flex w-full">

        <Box sx={{ display: { xs: 'flex', lg: 'none' }, width: '10000vw', padding: 0 }}>
         <MenuListMovileMetabo />
        </Box>
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display: 'flex'
          }}
        >
          <Box component={'span'} alignItems={'center'} justifyContent={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/metabo'}>
              <Typography variant='h1' className='text-lg'>{'MetaBo'}</Typography>
            </Link>
          </Box>
        </Box>
        
        <Box sx={{ display: { lg: 'flex', xs: 'none' }, marginLeft: '30px', textTransform: 'capitalize' }}>
          {!empty && <MenuListMetabo />}
        </Box>
      </div>
    </div>
  );
};

export default Header;
