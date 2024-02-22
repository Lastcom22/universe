import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { api } from '@/utils/api';
import { env } from '@/env.mjs';
import type { CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import FooterLogo from '../FooterLogo';
import { pickColorBasedOnBackground } from '@/utils/color';
import SelectedLanguageFooter from './LanguageFooter';
import { useSession } from 'next-auth/react';
import { SettingsEdge } from '@/utils/config/configs';
import Loader from '../Loader';

const Footer = () => {
  const t = useTranslations('Footer');
  const localize = useLocalizeOrDefault();
  const { data: session } = useSession();
  const user = session?.user;

  const { data: footer, isLoading: loadingFooter } = api.cmsMenuItem.getFooter.useQuery();

  const colorText = pickColorBasedOnBackground(env.NEXT_PUBLIC_TERTIARY, '#000', '#fff');

  const settings = SettingsEdge(env.NEXT_PUBLIC_CONFIG_CLIENT);

  if (!settings) return <Loader />;

  const multilanguage = settings.features_activation.multilanguage === 'true';

  return (
    <footer className="w-full">
      <div className="h-auto bg-tertiary pt-2">
        <div className="mx-auto mt-7 w-4/5 align-baseline">
          <div className="sm:w-1/5">
            <Link href={'/'}>
              <FooterLogo />
            </Link>
          </div>
          <div className="flex items-center justify-between p-6 max-sm:flex-col max-sm:gap-5">
            <div
              className="mt-2 flex w-full justify-start gap-4 border-t pl-2  pt-2 text-sm font-medium max-sm:w-full max-sm:flex-col max-sm:text-center max-sm:text-lg sm:mr-2"
              style={{ color: colorText, borderTopColor: colorText }}
            >
              {!loadingFooter &&
                footer &&
                footer.map((menu) => {
                  const localizedItem = localize<CmsFooterMenuItemTranslations & { lang: Language }>(menu);
                  if (!localizedItem || !localizedItem.url) return null;
                  return (
                    <Link
                      href={localizedItem?.url}
                      key={localizedItem?.name}
                      className="border-solid pr-3 last:border-r-0 sm:border-r"
                      style={{ borderColor: colorText }}
                    >
                      {localizedItem?.name}
                    </Link>
                  );
                })}
            </div>
            {user && multilanguage && <SelectedLanguageFooter settings={settings} />}
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-4/5 py-6">
        <div className="flex w-full justify-center text-xs max-sm:flex-col max-sm:gap-12">
          <div className="flex-1 max-sm:text-center">{t('copyright')}</div>
          <div className="flex flex-1 flex-col items-center gap-4 ">
            <p>{t('rate_our_software')}</p>
            <Image src={'/assets/images/capterra-logo.png'} alt={'capterra'} width={200} height={200} />{' '}
          </div>
          <div className="flex flex-1 justify-end max-sm:justify-center">
            <Image src={'/assets/images/powered_by_ideas4all.png'} alt={'powered by ideas4all'} width={200} height={200} />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
