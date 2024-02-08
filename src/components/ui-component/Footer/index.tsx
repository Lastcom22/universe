/* eslint-disable @typescript-eslint/no-non-null-assertion */
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { api } from '@/utils/api';
import {env} from '@/env.mjs'
import { FormControl, MenuItem, Select } from '@mui/material';
import type { CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import Loader from '../Loader';
import FooterLogo from '../FooterLogo';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { pickColorBasedOnBackground } from '@/utils/color';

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

  const colorText = pickColorBasedOnBackground(env.NEXT_PUBLIC_TERTIARY, '#000', '#fff');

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
            <div className="mt-2 flex w-full justify-start font-medium gap-4 border-t  pl-2 pt-2 text-sm max-sm:w-full max-sm:flex-col max-sm:text-center max-sm:text-lg sm:mr-2" style={{ color: colorText, borderTopColor: colorText}}>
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
                      style={{borderColor: colorText}}
                    >
                      {localizedItem?.name}
                    </Link>
                  );
                })}
            </div>
            <div className="flex w-1/6 max-sm:w-full -mr-28">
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
