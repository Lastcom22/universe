/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import { useState, useEffect } from 'react';
import { Divider, Autocomplete, TextField, Box, MenuItem } from '@mui/material';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import type { Countries } from '@prisma/client';
import TitleRequired from '@/components/ui-component/TitleRequired';

const Register = () => {
  const t = useTranslations('Login.sign_up');

  const { data: dataCountries } = api.countries.getAll.useQuery() as {
    data: Countries[] | null;
  };

  const [NameCountry, setNameCountry] = useState<string | null>('');
  const [cityValue, setCityValue] = useState<string | null>('');
  const [nameCity, setNameCity] = useState<null | string>(null);

  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    lastName: '',
    country: '',
    city: '',
    lang: ''
  });

  const [errors, setErrors] = useState({
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    lastName: '',
    country: '',
    city: '',
    lang: ''
  });
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const { data: languages } = api.language.getAll.useQuery();

  const { data: cities } = api.cities.getCityByCountryId.useQuery(formValues.country ?? '');

  useEffect(() => {
    if (selectedLanguage === '' && languages) {
      setSelectedLanguage(languages[0]!.abbreviation);
    }
  }, [languages, selectedLanguage]);

  const onChangeValue = (e: HTMLInputElement) => {
    setFormValues({ ...formValues, [e.name]: e.value });
  };

  const updateCountry = (event: React.SyntheticEvent, newValue: Countries | null) => {
    setFormValues({ ...formValues, country: newValue?.id ?? '' });
    setNameCountry(newValue?.name ?? '');
    setCityValue('');
  };

  const updateCity = (event: React.SyntheticEvent, value: string) => {
    const selectedCity = cities?.find((city) => city.name.toUpperCase() === value.toUpperCase());
    if (selectedCity) {
      setFormValues({ ...formValues, city: selectedCity.id ?? '' });
      setNameCity(null);
    }
  };

  console.log(dataCountries, errors, setErrors, NameCountry, nameCity);

  return (
    <div className="mt-5 flex w-80 items-center justify-center lg:w-1/2">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('createAccount')}</h2>
        <Divider className="mb-5" />
        <div>
          <InputText
            className="max-sm: justify-center"
            id={'user-email-inpt'}
            name="email"
            title={t('email')}
            type={'email'}
            required
            value={formValues.email}
            onChange={onChangeValue}
          />
          <InputText
            id={'user-username-inpt'}
            title={t('password')}
            type={'password'}
            required
            name="password"
            onChange={onChangeValue}
            value={formValues.password}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-passwordConfirm-inpt'}
            title={t('passwordConfirm')}
            type={'password'}
            onChange={onChangeValue}
            name="passwordConfirm"
            value={formValues.passwordConfirm}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-name-inpt'}
            title={t('name')}
            type={'text'}
            onChange={onChangeValue}
            defaultValue={formValues.name}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-lastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={formValues.lastName}
          />
          <TitleRequired id="user-country-inpt" title={t('country')} required />
          <Autocomplete
            id="country-select-demo"
            options={dataCountries ?? []}
            sx={{ mb: 2 }}
            autoHighlight
            getOptionLabel={(option) => option.name}
            onChange={updateCountry}
            renderOption={(props, option) => (
              <Box component="li" {...props}>
                {option.name} ({option.code})
              </Box>
            )}
            renderInput={(params) => <TextField {...params} label={t('labelCountry')} />}
          />
          <TitleRequired id="user-country-inpt" title={t('city')} required />
          <Autocomplete
            id="country-select-demo"
            value={cityValue}
            options={cities?.map((options) => options.name) ?? []}
            freeSolo
            sx={{ mb: 5 }}
            onInputChange={updateCity}
            autoHighlight
            renderInput={(params) => <TextField {...params} />}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-secondLastName-inpt'}
            title={t('lang')}
            type={'text'}
            defaultValue={formValues.lang}
          />
          <TextField
            select
            value={selectedLanguage}
            required
            label={t('ui-language')}
            onChange={(ev) => setSelectedLanguage(ev.target.value)}
            helperText={t('helper-language')}
          >
            {languages &&
              languages.map((option) => {
                return (
                  <MenuItem key={option.id} value={option.abbreviation}>
                    {option.abbreviation}
                  </MenuItem>
                );
              })}
          </TextField>
        </div>
      </div>
    </div>
  );
};
export default Register;
