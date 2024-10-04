import { Typography } from '@mui/material';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import ProfileAnalytics from '@/layout/Header/ProfileSection/ProfileSectionAnalytics';

const Header = () => {
  const t = useTranslations(`Analytics.Header`);

  return (
    <div className="w-full max-sm:text-black">
      <div className="m-auto flex w-full">
        {/* Logo */}
        <div className="flex items-center justify-start">
          <Link href={'/analytics'}>
            <Typography variant="h1" className="text-lg max-sm:text-white">
              {t('logo')}
            </Typography>
          </Link>
        </div>

        {/* Perfil */}
        <div className="flex flex-grow justify-end">{<ProfileAnalytics />}</div>
      </div>
    </div>
  );
};

export default Header;
