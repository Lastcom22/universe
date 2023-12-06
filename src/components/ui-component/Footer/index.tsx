import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { api } from '@/utils/api';
import { FormControl, MenuItem, Select } from '@mui/material';
import type { CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import Loader from '../Loader';
import FooterLogo from '../FooterLogo';

const Footer = () => {
  const t = useTranslations('Footer');
  const localize = useLocalizeOrDefault();

  const { data: languages, isLoading: loadingLanguages } = api.language.getAll.useQuery();
  const { data: user, isLoading: loadingUser } = api.users.me.useQuery();
  const { data: footer, isLoading: loadingFooter } = api.cmsMenuItem.getFooter.useQuery();

  return (
    <footer className="w-full">
      <div className="h-auto bg-primaryDark pt-2">
        <div className="mx-auto w-4/5 mt-7 align-baseline ">
          <div className='flex items-center justify-between p-6 max-sm:flex-col max-sm:gap-5'>
            <div className='w-1/5 max-sm:hidden'>
              <Link href={'/'}>
                <FooterLogo />
              </Link>
            </div>
           
            <div className="w-3/6 border-t mt-2 gap-4 text-sm max-sm:text-lg pt-2 pl-2 border-t-white font-thin text-white flex justify-start max-sm:flex-col max-sm:w-full max-sm:text-center">
              {!loadingFooter &&
                footer &&
                footer.map((menu) => {
                  const localizedItem = localize<CmsFooterMenuItemTranslations & { lang: Language }>(menu);
                  if (!localizedItem || !localizedItem.url) return null;
                  return (
                    <Link
                      href={localizedItem?.url}
                      key={localizedItem?.name}
                      className="sm:border-r border-solid border-white pr-3 last:border-r-0"
                    >
                      {localizedItem?.name}
                    </Link>
                  );
                })}
            </div>
            <div className='w-1/6 max-sm:w-full flex sm:justify-end'>
              <FormControl fullWidth>
                {loadingLanguages && <Loader />}
                <Select
                  value={!loadingUser && user ? user.details?.language : languages?.length ? languages[0] : null}
                  className={'bg-white h-10'}
                >
                  {!loadingLanguages &&
                    languages &&
                    languages.map((l) => {
                      return (
                        <MenuItem key={l.id} value={l.abbreviation}>
                          {l.name}
                        </MenuItem>
                      );
                    })}
                </Select>
              </FormControl>
            </div>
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
    </footer >
  );
};

export default Footer;
