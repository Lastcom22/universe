import { useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

const CreateDepartament = ({toggleToast}: WithSnackbarProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const saveFn = api.cities.create.useMutation();

  const doSave = () => {
    
    saveFn
      .mutateAsync({
        name,
        country,
        latitude,
        longitude
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        toggleToast(t('create_city_error'))
        console.error(err);
      });
  };

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('add_city')} />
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
          value={country}
          label={t('country')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setCountry(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={latitude}
          label={t('latitude')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setLatitude(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={longitude}
          label={t('longitude')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setLongitude(ev.target.value)}
        />        
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button disabled={!name || !country || !latitude || !longitude} onClick={doSave} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500">
            {t('save_tag')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel_tag')}
          </Button>
        </div>
      </div>
    </>
  );
}

export default withSnackbar(CreateDepartament);