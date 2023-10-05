/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { api } from '@/utils/api';
import { TextField, MenuItem } from '@mui/material';
import { useTranslations } from 'next-intl';
import { type User, type UserDetails, type Cities, type Countries } from '@prisma/client';
import { useRouter } from 'next/router';
import { lazy, useEffect, useState } from 'react';
import Button from '@/components/ui-component/Button';

const Loader = lazy(() => import('@/components/ui-component/Loader'));


interface Props {
  user?: User & { details?: UserDetails & { cities?: Cities & { Countries?: Countries | null } | null } | null };
}

const LanguageSelector = ({ user }: Props) => {
  const t = useTranslations('Edit');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(user?.details?.language ?? '');
  const router = useRouter();
  const { data: languages } = api.language.getAll.useQuery();
  const updateUser = api.users.update.useMutation();

  useEffect(() => {
    if (selectedLanguage === "" && languages) {
      setSelectedLanguage(languages[0]!.abbreviation)
    }
  }, [languages, selectedLanguage])

  console.log(user);
  const canSave = selectedLanguage !== user?.details?.language;

  const doSave = () => {
    if (canSave) {
      updateUser.mutate({
        id: user!.id,
        details: {
          language: selectedLanguage,
          cityId: user?.details?.cities?.id ?? ''
        }
      });
    }
  };
  useEffect(() => {
    if (updateUser.isSuccess) {
      router.reload();
    }
  }, [updateUser.isSuccess, router]);

  return (
    <>
      {updateUser.isLoading && <Loader />}
      <TextField
        select
        value={selectedLanguage}
        required
        label={t('ui-language')}
        onChange={(ev) => setSelectedLanguage(ev.target.value)}
        helperText={t('helper-language')}
      >
        {languages && languages.map((option) => {
          return (
            <MenuItem key={option.id} value={option.abbreviation}>
              {option.abbreviation}
            </MenuItem>
          );
        })}
      </TextField>
      <div className="flex w-full justify-end max-sm:justify-center">
        {<Button label={t('save')} onClick={doSave} disabled={updateUser.isLoading || !canSave} />}
      </div>
    </>
  );
};

export default LanguageSelector;
