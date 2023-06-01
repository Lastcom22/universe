import { Box } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import Logo from '@/components/ui-component/Logo';
import ProfileSection from '@/layout/Header/ProfileSection';
import MobileNavBar from '@/components/ui-component/MobileNavBar';
import { useTranslations } from 'next-intl';

const MenuList = lazy(() => import('./MenuList'));

const Header = ({ empty, unauthorized, t}: { empty?: boolean, unauthorized?:boolean, t: (str:string)=>void }) => {

  return (
    <div className="flex w-full justify-items-center">
      <div className="flex flex-row  lg:m-auto lg:flex-row lg:flex lg:w-full lg:max-w-6xl">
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
        
        
        <Box sx={{display:{lg:'flex',xs:'none'}}}>
        {!unauthorized && <ProfileSection />}
        </Box>
        </Box>
      </div>
      <Box sx={{display:{xs:'flex',lg:'none'} ,width:'100%'}}>
            <MobileNavBar  list={[{title:"withCms.program", link: "/", fields: "",linkFields:'/field1'}, {title: 'withCms.intra', link: "/otro", fields: "", linkFields:'/field2'}, {title: 'withCms.projects', link: "/otro", fields: "", linkFields:'/field2'},{title: 'withCms.reports', link: "/otro", fields: "", linkFields:'/field2'},{title: 'withCms.hub', link: "/otro", fields: "", linkFields:'/field2'}]} />
          </Box>
    </div>
  );
};

export default Header;
