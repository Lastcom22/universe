/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import { useState, useEffect } from 'react';
import { Divider, Autocomplete, TextField, Box, MenuItem, FormControlLabel, Checkbox } from '@mui/material';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import type { Countries } from '@prisma/client';
import TitleRequired from '@/components/ui-component/TitleRequired';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { fetchNewCityData } from '@/utils/geocode/apiService';
import { useRouter } from 'next/router';

type dataCity = {
  formattedAddress: string,
  latitude: number,
  longitude: number
}


const Register = () => {
  const t = useTranslations('Login.sign_up');

  const router = useRouter();

  const createUser = api.users.create.useMutation()

  const { data: dataCountries } = api.countries.getAllPublic.useQuery() as {
    data: Countries[] | null;
  };

  const [NameCountry, setNameCountry] = useState<string | null>('');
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

  console.log(formValues)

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
  const { data: languages } = api.language.getAllPublic.useQuery();

  const { data: cities } = api.cities.getCityByCountryIdPublic.useQuery(formValues.country ?? '');

  const [newCity, setNewCity] = useState<null | string>(null);

  const toSaveUser = async () => { 
    if (newCity) {
      const newData = await fetchNewCityData(newCity, NameCountry) as dataCity;

      createUser.mutateAsync({
        email: formValues.email,
        password: formValues.password, 
        firstName: formValues.name,
        firstLastName: formValues.lastName,
        language: selectedLanguage        ,
        countryId: formValues.country,
        cityName: newData.formattedAddress,
        latitude: newData.latitude.toString(),
        longitude: newData.longitude.toString(),
        isCityNew: true
      }).then(() => router.reload()).catch((e) => console.log(e) )
    } else {
      createUser.mutateAsync({
        email: formValues.email,
        password: formValues.password, 
        firstName: formValues.name,
        firstLastName: formValues.lastName,
        language: selectedLanguage,
        cityId: formValues.city
      }).then(() => router.reload()).catch((e) => console.log(e) )
    }
   };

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
    setNameCountry(newValue?.name ?? '')
  };

  const updateCity = (event: React.SyntheticEvent, value: string) => {
    const selectedCity = cities?.find((city) => city.name.toUpperCase() === value.toUpperCase());
    if (selectedCity) {
      setFormValues({ ...formValues, city: selectedCity.id ?? '' });
      setNameCity(null);
    } else {
      setNewCity(value);
    }
  };

    console.log(dataCountries, errors, setErrors, NameCountry, nameCity); 

  return (
    <div className="mt-10 flex w-1/2 items-center justify-center">
      <div className="w-full rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('createAccount')}</h2>
        <Divider className="mb-5" />
        <div className='text-sm'>
          <InputText
            className="max-sm: justify-center form-height"
            id={'user-email-inpt'}
            name="email"
            title={t('email')}
            type={'email'}
            required
            value={formValues.email}
            onChange={onChangeValue}
          />
          <InputText
            className="form-height"
            id={'user-username-inpt'}
            title={t('password')}
            type={'password'}
            required
            name="password"
            onChange={onChangeValue}
            value={formValues.password}
          />
          <InputText
            className="max-sm: justify-center form-height"
            id={'user-passwordConfirm-inpt'}
            title={t('passwordConfirm')}
            type={'password'}
            onChange={onChangeValue}
            name="passwordConfirm"
            value={formValues.passwordConfirm}
          />
          <InputText
            className="max-sm: justify-center form-height"
            id={'user-name-inpt'}
            title={t('name')}
            type={'text'}
            name='name'
            onChange={onChangeValue}
            defaultValue={formValues.name}
          />
          <InputText
            className="max-sm: justify-center form-height"
            id={'user-lastName-inpt'}
            title={t('lastname')}
            type={'text'}
            onChange={onChangeValue}
            name='lastName'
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
            id="city-select-demo"
            options={cities?.map((options) => options.name) ?? []}
            freeSolo
            sx={{ mb: 5 }}
            onInputChange={updateCity}
            autoHighlight
            renderInput={(params) => <TextField {...params} />}
          />
          <TitleRequired id="user-language-inpt" title={t('lang')} required />
          <TextField
            select
            value={selectedLanguage}
            required
            className="w-full"
            onChange={(ev) => setSelectedLanguage(ev.target.value)}
            helperText={t('descLanguage')}
            InputProps={{
              style: {
                height: '35px'
              },
            }}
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
          <div className="my-6">
            <FormControlLabel control={<Checkbox size="small" />} label={<p className="text-sm">{t('checkboxDesc')}</p>} />
          </div>
          <p>
            {t('consentPart1')}
            <b>{t('consentPart')}</b>
            {t('consentPart2')}
            <a href="" className="text-secondary">
              {t('privacyPolicy')}
            </a>
            {t('consentPart3')}
            <a href="" className="text-secondary">
              {t('termsOfUse')}
            </a>
            {t('consentPart4')}
          </p>

          <Button classButton="text-white w-full my-3" label={t('register')} onClick={toSaveUser} />
          <Divider className="mt-3" />
          <div className="flex justify-between p-3 bg-gray-100">
            <p className='font-bold'>{t('login')}</p>
            <Link href={'/login'} className="text-secondary">
              {t('linklogin')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Register;
