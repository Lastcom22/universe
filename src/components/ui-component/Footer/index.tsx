import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { api } from '@/utils/api';
import { FormControl, MenuItem, Select } from '@mui/material';
import type { CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import Loader from '../Loader';

const Footer = () => {
  const t = useTranslations('Footer');
  const localize = useLocalizeOrDefault();

  const { data: languages, isLoading: loadingLanguages } = api.language.getAll.useQuery();
  const { data: user, isLoading: loadingUser } = api.users.me.useQuery();
  const { data: footer, isLoading: loadingFooter } = api.cmsMenuItem.getFooter.useQuery();

  return (
    <footer className="mt-10 w-full">
      <div className="h-36 bg-primaryDark pt-5">
        <div className="mx-auto flex w-3/5">
          <div className="mx-auto mt-10 flex w-4/5 gap-4 border-t border-t-white pt-2 pl-2 text-xs font-thin text-white">
            {!loadingFooter &&
              footer &&
              footer.map((menu) => {
                const localizedItem = localize<CmsFooterMenuItemTranslations & { lang: Language }>(menu);
                if (!localizedItem || !localizedItem.url) return null;
                return (
                  <Link
                    href={localizedItem?.url}
                    key={localizedItem?.name}
                    className="border-r border-solid border-white pr-3 last:border-r-0"
                  >
                    {localizedItem?.name}
                  </Link>
                );
              })}
          </div>
          <div>
            <FormControl fullWidth>
              {loadingLanguages && <Loader />}
              <Select
                value={!loadingUser && user ? user.details?.language : languages?.length ? languages[0] : null}
                className={'bg-white'}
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
      <div className="mx-auto flex w-4/5 py-6">
        <div className="flex w-full justify-center text-xs">
          <div className="flex-1">{t('copyright')}</div>
          <div className="flex flex-1 flex-col items-center gap-4">
            <p>{t('rate_our_software')}</p>
            <Image src={'/assets/images/capterra-logo.png'} alt={'capterra'} width={200} height={200} />{' '}
          </div>
          <div className="flex flex-1 justify-end">
            <Image src={'/assets/images/powered_by_ideas4all.png'} alt={'powered by ideas4all'} width={200} height={200} />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
