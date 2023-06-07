import { Box, Typography } from '@mui/material';
import Link from 'next/link';
import { lazy } from 'react';
import ProfileSection from '@/layout/Header/ProfileSection';
import { MENULIST } from '@/menu-items';
import { type MenuListVariant } from '@/menu-items/index';
import { useTranslations } from 'next-intl';
import MobileNavBar from '@/components/ui-component/MobileNavBar';


const MenuList = lazy(() => import('@/layout/Header/MenuList'));

const Header = ({ empty }: { empty?: boolean }) => {
  const t = useTranslations(`Header.cms`);

  return (
    <div className="w-full justify-items-center max-sm:text-black">
      <div className="m-auto flex w-full">

      <Box sx={{display:{xs:'flex',lg:'none'} ,width:'10000vw',padding:0}}>
            <MobileNavBar list={[{title:"cms.users", link: "/", fields: "",linkFields:'http://localhost:3000/admin'},{title:"cms.ideas", link: "/", fields: "",linkFields:'http://localhost:3000/admin'},{title:"cms.categories", link: "/", fields: "",linkFields:'http://localhost:3000/admin'},{title:"cms.comments", link: "/", fields: "",linkFields:'http://localhost:3000/admin'},{title:"cms.expert-area", link: "/", fields: "",linkFields:'http://localhost:3000/admin'},{title:"cms.cms", link: "/", fields: "",linkFields:'http://localhost:3000/admin'},{title:"cms.config", link: "/", fields: "",linkFields:'http://localhost:3000/admin'}]}/>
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
              <Typography variant='h1' className='text-lg'>{t("logo")}</Typography>
            </Link>
          </Box>
        </Box>
        
        

        <Box sx={{ flexGrow: 1,display:{xs:'none',lg:'flex'} }} />
          <Box sx={{display:{lg:'flex',xs:'none'}}}>
        {!empty && <MenuList variant={MENULIST.cms as MenuListVariant}/>}
        </Box>

        <Box sx={{display:{lg:'flex',xs:'none'}, flexGrow: 1 }} >
        <ProfileSection />
        </Box>
      </div>
    </div>
  );
};

export default Header;
