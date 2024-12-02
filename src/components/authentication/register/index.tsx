/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import { useState, useEffect, useMemo } from 'react';
import { Divider, Autocomplete, TextField, Box, MenuItem, FormControlLabel, Checkbox } from '@mui/material';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { type Countries, ExtraFieldType } from '@prisma/client';
import TitleRequired from '@/components/ui-component/TitleRequired';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { fetchNewCityData } from '@/utils/geocode/apiService';
import { useRouter } from 'next/router';
import FlashMessage from '@/utils/flash-messages/messages';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import ExtraFieldDisplay from '@/components/ui-component/ExtraFieldDisplay';
import type { EdgeConfig } from '@/types/edge_config';
import { stripHtml } from '@/pages/admin/ideas';
import { isValidEmail } from '@/utils/emailUtils';

export type dataCity = {
  formattedAddress: string;
  latitude: number;
  country?: string;
  longitude: number;
};

interface ExtraFieldsCreate {
  userExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
}

const Register = ({ settings, sendNotifications }: { settings: EdgeConfig['login'] } & WithNotificationProps) => {
  const t = useTranslations('Login.sign_up');
  //settins
  const passwordValidationChars = settings.password_validation_char || '';
  const geoname = settings.geoname === 'true';
  const emailDomainRegExp = settings.domain_regexp_of_email_in_registration;
  const allMandatoryfield = settings.make_all_fillable_fields_mandatory === 'true';

  const [openFlash, setOpenFlash] = useState(false);

  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const createUser = api.users.create.useMutation();

  const { data: dataCountries } = api.countries.getAll.useQuery() as {
    data: Countries[] | null;
  };

  const [NameCountry, setNameCountry] = useState<string | null>('');

  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    lastName: '',
    country: '',
    city: '',
    lang: '',
    userName: ''
  });

  const { data: emailAvailability } = api.users.checkEmailAvailability.useQuery({
    email: formValues.email
  });

  const { data: userNameAvailability } = api.users.checkUserNameAvailability.useQuery({
    userName: formValues.userName
  });

  const [errors, setErrors] = useState({
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    lastName: '',
    country: '',
    city: '',
    lang: '',
    extraField: '',
    userName: ''
  });

  const validateForm = () => {
    setLoading(true);

    const newErrors: typeof errors = {
      email: '',
      password: '',
      passwordConfirm: '',
      name: '',
      lastName: '',
      country: '',
      city: '',
      lang: '',
      extraField: '',
      userName: ''
    };

    // Validaciones
    if (!formValues.email) {
      newErrors.email = t('errors.email.required');
    } else if (!isValidEmail(formValues.email)) {
      newErrors.email = t('errors.email.invalid');
    } else if (!emailAvailability?.available) {
      newErrors.email = t('emailNotAVailable');
    } else if (!new RegExp(emailDomainRegExp).test(formValues.email)) {
      newErrors.email = t('errors.email.invalidDomain', { domain: emailDomainRegExp });
    }

    //usernameType

    if (settings.type === 'username') {
      if (!formValues.userName) {
        newErrors.userName = t('errors.userName.required');
      } else if (!/^\S+$/.test(formValues.userName)) {
        newErrors.userName = t('errors.userName.noSpaces');
      } else if (!userNameAvailability?.available) {
        newErrors.userName = t('errors.userName.notAvailable');
      }
    } else {
      const username = formValues.email.split('@')[0];
      formValues.userName = username ?? '';
    }

    if (!formValues.password) {
      newErrors.password = t('errors.password.required');
    } else if (formValues.password.length < 7) {
      newErrors.password = t('errors.password.invalid');
    } else if (passwordValidationChars && !new RegExp(`[${passwordValidationChars}]`).test(formValues.password)) {
      newErrors.password = t('errors.password.invalidChars', { chars: passwordValidationChars });
    }

    if (!formValues.passwordConfirm) {
      newErrors.passwordConfirm = t('errors.passwordConfirm.required');
    } else if (formValues.password !== formValues.passwordConfirm) {
      newErrors.passwordConfirm = t('errors.passwordConfirm.mismatch');
    }

    if (!formValues.country) {
      newErrors.country = t('errors.country');
    }

    if (!formValues.city && !newCity) {
      newErrors.city = t('errors.city');
    }

    if (!selectedLanguage) {
      newErrors.lang = t('errors.lang');
    }

    if (allMandatoryfield) {
      if (!formValues.name) {
        newErrors.name = t('errors.required');
      }
      if (!formValues.lastName) {
        newErrors.lastName = t('errors.required');
      }
    }

    if (userExtraFields && extraField) {
      userExtraFields.forEach((extra) => {
        if (extra.required) {
          const requiredExtraField = extraField.find((value) => value.userExtraFieldId === extra.id);
          if (!requiredExtraField || !requiredExtraField.value || requiredExtraField.value === '<p><br></p>') {
            newErrors.extraField = `El campo extra requerido con ID ${extra.id} no tiene un valor.`;
            return;
          }
        }
      });
    }

    setErrors(newErrors);

    return Object.values(newErrors).every((e) => e === '');
  };

  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const { data: languages } = api.language.getAll.useQuery();

  //extrafeild
  const { data: userExtraFields } = api.userExtraField.getAll.useQuery();
  const [extraField, setExtraField] = useState<ExtraFieldsCreate[]>([]);

  const { data: cities } = api.cities.getCityByCountryId.useQuery(formValues.country ?? '');

  const [newCity, setNewCity] = useState<null | string>(null);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const toSaveUser = async () => {
    if (validateForm()) {
      const createUserMutation = async (cityId?: string, dataNewCity?: dataCity) => {
        try {
          await createUser.mutateAsync({
            email: formValues.email,
            password: formValues.password,
            firstName: stripHtml(formValues.name),
            userName: stripHtml(formValues.userName),
            firstLastName: stripHtml(formValues.lastName),
            language: selectedLanguage,
            countryId: formValues.country,
            cityName: dataNewCity?.formattedAddress || undefined,
            latitude: dataNewCity?.latitude?.toString() || undefined,
            longitude: dataNewCity?.longitude?.toString() || undefined,
            isCityNew: !!dataNewCity,
            cityId: cityId,
            extraFields: extraField.map((extra) => ({
              userExtraFieldId: extra.userExtraFieldId,
              value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
            }))
          });

          router.push(`/users/sendConfirmationEmail/${encodeURIComponent(formValues.email)}`).catch((err) => console.log(err));
          sendNotifications();
        } catch (e) {
          console.log(e);
        }
      };

      if (newCity) {
        const newData = (await fetchNewCityData(newCity, NameCountry ?? '', geoname)) as dataCity;
        const newCt = cities?.find((city) => city.name.toUpperCase() === newData.formattedAddress.toUpperCase());
        if (newCt) {
          createUserMutation(newCt?.id).catch((err) => console.log(err));
        } else {
          createUserMutation(undefined, newData).catch((err) => console.log(err));
        }
      } else {
        createUserMutation(formValues.city).catch((err) => console.log(err));
      }
      setLoading(false);
    } else {
      setOpenFlash(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedLanguage === '' && languages) {
      setSelectedLanguage(languages[0]!.abbreviation);
    }
  }, [languages, selectedLanguage]);

  const onChangeValue = (e: HTMLInputElement) => {
    setFormValues({ ...formValues, [e.name]: e.value });
    setErrors({ ...errors, [e.name]: '' });
  };

  const updateCountry = (event: React.SyntheticEvent, newValue: Countries | null) => {
    setFormValues({ ...formValues, country: newValue?.id ?? '' });
    setNameCountry(newValue?.name ?? '');
    setErrors({ ...errors, country: '' });
  };

  const updateCity = (event: React.SyntheticEvent, value: string) => {
    const selectedCity = cities?.find((city) => city.name.toUpperCase() === value.toUpperCase());
    setErrors({ ...errors, city: '' });
    if (selectedCity) {
      setFormValues({ ...formValues, city: selectedCity.id ?? '' });
    } else {
      setNewCity(value);
    }
  };

  return (
    <>
      <div className="mt-10 flex items-center justify-center sm:w-1/2">
        <div className="w-full rounded-lg bg-white p-8 shadow-md">
          {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
          <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('createAccount')}</h2>
          <Divider className="mb-5" />
          <div className="text-sm">
            <InputText
              className="max-sm: form-height justify-center"
              id={'user-email-inpt'}
              name="email"
              title={t('email')}
              type={'email'}
              required
              value={formValues.email}
              onChange={onChangeValue}
            />
            <p className="-mt-4 text-red-500">{errors.email}</p>

            {settings.type === 'username' && (
              <>
                <InputText
                  className="max-sm: form-height justify-center"
                  id={'user-userName-inpt'}
                  name="userName"
                  title={t('userName')}
                  type={'text'}
                  required
                  value={formValues.userName}
                  onChange={onChangeValue}
                />
                <p className="-mt-4 text-red-500">{errors.userName}</p>
              </>
            )}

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
            <p className="-mt-4 text-red-500">{errors.password}</p>
            <InputText
              className="max-sm: form-height justify-center"
              id={'user-passwordConfirm-inpt'}
              title={t('passwordConfirm')}
              type={'password'}
              onChange={onChangeValue}
              name="passwordConfirm"
              value={formValues.passwordConfirm}
            />
            <p className="-mt-4 text-red-500">{errors.passwordConfirm}</p>
            <InputText
              required={allMandatoryfield}
              className="max-sm: form-height justify-center"
              id={'user-name-inpt'}
              title={t('name')}
              type={'text'}
              name="name"
              onChange={onChangeValue}
              defaultValue={formValues.name}
            />
            <p className="-mt-4 text-red-500">{errors.name}</p>
            <InputText
              required={allMandatoryfield}
              className="max-sm: form-height justify-center"
              id={'user-lastName-inpt'}
              title={t('lastname')}
              type={'text'}
              onChange={onChangeValue}
              name="lastName"
              defaultValue={formValues.lastName}
            />
            <p className="-mt-4 text-red-500">{errors.lastName}</p>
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
            <p className="-mt-4 mb-5 text-red-500">{errors.country}</p>

            <TitleRequired id="user-country-inpt" title={t('city')} required />
            <Autocomplete
              id="city-select-demo"
              options={cities?.map((options) => options.name) ?? []}
              freeSolo
              sx={{ mb: 7 }}
              onInputChange={updateCity}
              autoHighlight
              renderInput={(params) => <TextField {...params} />}
            />
            <p className="-mt-12 mb-5 text-red-500">{errors.city}</p>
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
                }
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
            <p className="-mt-4 text-red-500">{errors.lang}</p>
            {userExtraFields?.map((extra) => {
              return (
                <div key={`extraField-${extra.id}`} className="my-3">
                  <ExtraFieldDisplay
                    options={extra.options ?? ''}
                    id={extra.id}
                    descripcion={extra.description}
                    type={extra.type}
                    title={extra.title}
                    require={extra.required}
                    onChange={(value) =>
                      setExtraField((prev) => [
                        ...prev.filter((it) => it.userExtraFieldId !== extra.id),
                        {
                          userExtraFieldId: extra.id,
                          value: value as string,
                          type: extra.type
                        }
                      ])
                    }
                    placeholder={extra.placeholder ?? ''}
                    value={extraField.find((it) => it.userExtraFieldId === extra.id)?.value ?? ''}
                  />
                </div>
              );
            })}
            <div className="my-6">
              <FormControlLabel control={<Checkbox size="small" />} label={<p className="text-sm">{t('checkboxDesc')}</p>} />
            </div>
            <p>
              {t('consentPart1')}
              <b>{t('consentPart')}</b>
              {t('consentPart2')}
              <Link href="/terms-and-conditions" className="text-secondary">
                {t('privacyPolicy')}
              </Link>
              {t('consentPart3')}
              <Link href="/privacy-policy" className="text-secondary">
                {t('termsOfUse')}
              </Link>
              {t('consentPart4')}
            </p>

            <Button classButton="text-white w-full my-3" disabled={loading} label={t('register')} onClick={toSaveUser} />
            <Divider className="mt-3" />
            <div className="flex justify-between bg-gray-100 p-3">
              <p className="font-bold">{t('login')}</p>
              <Link href={'/login'} className="text-secondary">
                {t('linklogin')}
              </Link>
            </div>
          </div>
        </div>
      </div>
      {loading && <LoadingCircle />}
    </>
  );
};
export default withNotification(Register);
