/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Box } from '@mui/material';
import Link from 'next/link';
import Logo from '@/components/ui-component/Logo';
import MobileNavBar from '@/components/ui-component/MobileNavBar';
import MenuList from './MenuList';
import { useSession } from 'next-auth/react';
import dynamic from 'next/dynamic';
import ProfileSection from '@/layout/Header/ProfileSection';
import { type EdgeConfig } from '@/types/edge_config';

const Header = ({ empty, unauthorized, settings }: { empty?: boolean; unauthorized?: boolean; settings: EdgeConfig }) => {
  const { data: session } = useSession();

  //settings
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';

  const user = session?.user;

  const ProfileSection = user
    ? dynamic(() => import('@/layout/Header/ProfileSection'))
    : dynamic(() => import('@/layout/Header/ProfileSection/PublicProfile'));

  return (
    <div className="flex h-[72px] w-full justify-items-center">
      <div className="header-height m-auto flex w-full max-w-6xl flex-row max-sm:hidden">
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display: { xs: 'none', lg: 'flex' }
          }}
        >
          <Box component={'span'} alignItems={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/'}>
              <Logo />
            </Link>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'space-around' }}>
          {(!empty || user) && <MenuList settings={settings} />}
        </Box>

        <Box sx={{ display: { lg: 'flex', xs: 'none' }, marginLeft: { lg: cmsDisabled ? 0 : 19, xs: 0 } }}>
          {!unauthorized && <ProfileSection settings={settings} />}
        </Box>
      </div>
      {(!empty || (user && !unauthorized)) && (
        <Box sx={{ display: { xs: 'flex', lg: 'none' }, width: '100%' }}>
          <MobileNavBar settings={settings} />
        </Box>
      )}
    </div>
  );
};

export default Header;
Header.messages = ['Header', ...ProfileSection.messages, ...MobileNavBar.messages];
