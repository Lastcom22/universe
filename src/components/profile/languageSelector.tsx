/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { api } from '@/utils/api';
import { TextField, MenuItem } from '@mui/material';

import { type User, type UserDetails } from '@prisma/client';
import { useRouter } from 'next/router';
import { lazy, useEffect, useState } from 'react';
import Button from '@/components/ui-component/Button';

const Loader = lazy(() => import('@/components/ui-component/Loader'));

interface Props {
  user?: User & { details: UserDetails | null };
}

const LanguageSelector = ({ user }: Props) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>(user?.details?.language ?? 'en');
  const router = useRouter();
  const languages = ['en', 'es'];
  const updateUser = api.users.update.useMutation();

  const canSave = selectedLanguage !== user?.details?.language;

  const doSave = () => {
    if (canSave) {
      updateUser.mutate({
        id: user!.id,
        details: {
          language: selectedLanguage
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
        label={'Idioma de la interfaz'}
        onChange={(ev) => setSelectedLanguage(ev.target.value)}
        helperText="Selecciona el idioma en el que quieras ver Comunidad de Innovación. Solo cambiará la interfaz"
      >
        {languages.map((option) => {
          return (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          );
        })}
      </TextField>
      <div className="flex w-full justify-end max-sm:justify-center">
        {<Button classButton='text-white' label="Guardar cambios" onClick={doSave} disabled={updateUser.isLoading || !canSave} />}
      </div>
    </>
  );
};

export default LanguageSelector;
