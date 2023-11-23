import { useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Autocomplete, Box, Button, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import {type Countries } from '@prisma/client';

const CreateCity = ({ toggleToast }: WithSnackbarProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState('');
  const [countryId, setCountryId] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const saveFn = api.cities.create.useMutation();
  const {data: dataCountries} = api.countries.getAll.useQuery() as {
    data: Countries[] | null;
  };

  const doSave = () => {

    saveFn
      .mutateAsync({
        name,
        country: countryId,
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

  const updateCountry = (event: React.SyntheticEvent, newValue: Countries | null) => {
    setCountryId(newValue?.id ?? '')
  };
  return (
    <>
      <div className="w-full sm:w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('add_city')} />
        <TextField
          id="outlined-basic"
          value={name}
          label={t('name_tag')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setName(ev.target.value)}
        />
        <Autocomplete
        id="country-select-demo"
        value={dataCountries?.find((country) => country.id === countryId) ?? null}
        options={dataCountries ?? []}
        sx={{mb:2}}
        autoHighlight
        getOptionLabel={(option) => option.name}
        onChange={updateCountry}
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            {option.name} ({option.code})
          </Box>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label={t("country")}
          />
        )}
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
          <Button disabled={!name || !countryId || !latitude || !longitude} onClick={doSave} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500">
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

export default withSnackbar(CreateCity);