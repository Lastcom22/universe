import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, FormControlLabel, Switch, TextField } from '@mui/material';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { api } from '@/utils/api';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';

const CreateLanguage = ({ toggleToast }: WithSnackbarProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState('');
  const [abbreviation, setAbbreviation] = useState('');
  const [active, setActive] = useState(false);

  const saveFn = api.language.create.useMutation();

  const doSave = () => {
    saveFn
      .mutateAsync({
        name,
        abbreviation,
        active
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        toggleToast(t('create_language_error'));
        console.error(err);
      });
  };

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400 sm:w-4/6">
        <ArticleWithTitle title={t('add_language')} />
        <TextField
          id="outlined-basic"
          value={name}
          label={t('name_tag')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setName(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={abbreviation}
          label={t('abbreviation_language')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setAbbreviation(ev.target.value)}
        />
        <FormControlLabel control={<Switch value={active} onChange={(ev, val) => setActive(val)} />} label={t('active')} />
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!name || !abbreviation}
            onClick={doSave}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-800"
          >
            {t('save_tag')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel_tag')}
          </Button>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(CreateLanguage);
