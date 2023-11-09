import { Box } from '@mui/material';
import Link from 'next/link';
import Logo from '@/components/ui-component/Logo';
import ProfileSection from '@/layout/Header/ProfileSection';
import MobileNavBar from '@/components/ui-component/MobileNavBar';
import MenuList from './MenuList';

const Header = ({ empty, unauthorized }: { empty?: boolean; unauthorized?: boolean }) => {
  return (
    <div className="flex w-full justify-items-center">
      <div className="m-auto flex w-full max-w-6xl flex-row max-sm:hidden header-height">
        {/* logo */}
        <Box
          sx={{
            width: 228,
            display: { xs: 'none', lg: 'flex' }
          }}
        >
          <Box component={'span'} alignItems={'center'} justifyContent={'center'} sx={{ display: { xs: 'none', md: 'flex' }, flexGrow: 1 }}>
            <Link href={'/'}>
              <Logo />
            </Link>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'space-around' }}>{!empty && <MenuList />}</Box>

        <Box sx={{ display: { lg: 'flex', xs: 'none' }, marginLeft: { lg: 19, xs: 0 } }}>{!unauthorized && <ProfileSection />}</Box>
      </div>
      {!unauthorized && (
        <Box sx={{ display: { xs: 'flex', lg: 'none' }, width: '100%' }}>
          <MobileNavBar />
        </Box>
      )}
    </div>
  );
};

export default Header;
Header.messages = ['Header', ...ProfileSection.messages, ...MobileNavBar.messages];
