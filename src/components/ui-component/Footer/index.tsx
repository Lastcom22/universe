/* eslint-disable @typescript-eslint/no-non-null-assertion */
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { api } from '@/utils/api';
import { FormControl, MenuItem, Select } from '@mui/material';
import type { CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import Loader from '../Loader';
import FooterLogo from '../FooterLogo';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const Footer = () => {
  const t = useTranslations('Footer');
  const localize = useLocalizeOrDefault();
  const router = useRouter();

  const { data: languages, isLoading: loadingLanguages } = api.language.getAll.useQuery();
  const { data: user, isLoading: loadingUser } = api.users.me.useQuery();
  const { data: footer, isLoading: loadingFooter } = api.cmsMenuItem.getFooter.useQuery();

  const [selectedLanguage, setSelectedLanguage] = useState<string>(user?.details?.language ?? 'ES');

  useEffect(() => {
    if (!loadingUser && user) {
      setSelectedLanguage(user.details?.language ?? 'ES');
    }
  }, [loadingUser, user]);

  const updateUser = api.users.update.useMutation();

  const doSave = (lang: string) => {
    setSelectedLanguage(lang);
    updateUser.mutate({
      id: user!.id,
      details: {
        language: lang
      }
    });
  };

  useEffect(() => {
    if (updateUser.isSuccess) {
      router.reload();
    }
  }, [updateUser.isSuccess, router]);

  return (
    <footer className="w-full">
      <div className="h-auto bg-primaryDark pt-2">
        <div className="mx-auto mt-7 w-4/5 align-baseline ">
          <div className="flex items-center justify-between p-6 max-sm:flex-col max-sm:gap-5">
            <div className="w-1/5 max-sm:hidden">
              <Link href={'/'}>
                <FooterLogo />
              </Link>
            </div>

            <div className="mt-2 flex w-3/6 justify-start gap-4 border-t border-t-white pl-2 pt-2 text-sm font-thin text-white max-sm:w-full max-sm:flex-col max-sm:text-center max-sm:text-lg">
              {!loadingFooter &&
                footer &&
                footer.map((menu) => {
                  const localizedItem = localize<CmsFooterMenuItemTranslations & { lang: Language }>(menu);
                  if (!localizedItem || !localizedItem.url) return null;
                  return (
                    <Link
                      href={localizedItem?.url}
                      key={localizedItem?.name}
                      className="border-solid border-white pr-3 last:border-r-0 sm:border-r"
                    >
                      {localizedItem?.name}
                    </Link>
                  );
                })}
            </div>
            <div className="flex w-1/6 max-sm:w-full sm:justify-end">
              <FormControl fullWidth>
                {loadingLanguages && <Loader />}
                <Select value={selectedLanguage} className={'h-10 bg-white'} title="lang" onChange={(ev) => doSave(ev.target.value)}>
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
    </footer>
  );
};

export default Footer;
