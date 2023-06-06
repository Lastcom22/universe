import { Box } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import Logo from '@/components/ui-component/Logo';
import ProfileSection from '@/layout/Header/ProfileSection';
import MobileNavBar from '@/components/ui-component/MobileNavBar';

const MenuList = lazy(() => import('./MenuList'));

const Header = ({ empty, unauthorized }: { empty?: boolean, unauthorized?:boolean}) => {

  return (
    <div className="flex w-full justify-items-center ">
      <div className="flex flex-row  m-auto flex-row flex w-full max-w-6xl max-sm:hidden">
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display:{xs:'none',lg:'flex'}
          }}
        >
          <Box  component={'span'} alignItems={'center'} justifyContent={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/'}>
              <Logo />
            </Link>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1 ,display:{xs:'none',lg:'flex'} ,justifyContent:"center"}} >
        {!empty && <MenuList/>}
        
        
        <Box sx={{display:{lg:'flex',xs:'none'},marginLeft:{lg:19,xs:0}}}>
        {!unauthorized && <ProfileSection />}
        </Box>
        </Box>
      </div>
      <Box sx={{display:{xs:'flex',lg:'none'} ,width:'100%'}}>
            <MobileNavBar  list={[{title:"withCms.program", link: "/", }, {title: 'withCms.intra', link: "/otro", }, {title: 'withCms.projects', link: "/otro", },{title: 'withCms.reports', link: "/otro", },{title: 'withCms.hub', link: "/otro", }]} />
          </Box>
    </div>
  );
};

export default Header;
