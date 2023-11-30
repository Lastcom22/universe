/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import InputText from '@/components/ui-component/InputText';
import { api } from '@/utils/api';
import { ExtraFieldType, type User, type UserDetails, type Cities, type Countries } from '@prisma/client';
import React, { useEffect, useReducer, useState, useMemo } from 'react';
import Button from '@/components/ui-component/Button';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { useTranslations } from 'next-intl';
import { TextField, Autocomplete, Box } from '@mui/material';
import ExtraFieldDisplay from '../ui-component/ExtraFieldDisplay';
import TitleRequired from '../ui-component/TitleRequired';
import { useRouter } from 'next/router';
import FlashMessage from '@/utils/flash-messages/messages';

interface ExtraFieldsCreate {
  userExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
  userId: string;
  id: string;
}
interface UserState {
  email?: string;
  details?: Partial<UserDetails>;
}
interface StateAction extends UserState {
  type: 'change_email' | 'change_name' | 'init' | 'change_firstLastName' | 'change_secondLastName';
}
function reducer(state: UserState, action: StateAction) {
  switch (action.type) {
    case 'change_email': {
      return {
        ...state,
        email: action.email
      };
    }
    case 'change_name': {
      return {
        ...state,
        details: { ...state.details, firstName: action.details?.firstName }
      };
    }
    case 'change_firstLastName': {
      return {
        ...state,
        details: { ...state.details, firstLastName: action.details?.firstLastName }
      };
    }
    case 'change_secondLastName': {
      return {
        ...state,
        details: { ...state.details, secondLastName: action.details?.secondLastName }
      };
    }
    case 'init': {
      return {
        ...state,
        email: action.email,
        details: action.details
      };
    }
  }
}

interface Props {
  user?: User & { details?: (UserDetails & { cities?: (Cities & { Countries?: Countries | null }) | null }) | null };
}

const AccountSettings = ({ user, toggleToast }: Props & WithSnackbarProps) => {
  const t = useTranslations('Edit');
  const [state, dispatch] = useReducer(reducer, {
    email: '',
    details: {}
  });
  const router = useRouter();
  const [openFlash, setOpenFlash] = useState(false);

  const { data: valuesExtraFromIdeas } = api.valueExtraField.getFromUser.useQuery({ userId: user?.id ?? '' });

  const [extraField, setExtraField] = useState<ExtraFieldsCreate[]>([]);

  //values
  const [IdCountry, setIdCountry] = useState<string | null>(user?.details?.cities?.Countries?.id ?? null);
  const [NameCountry, setNameCountry] = useState<string | null>(user?.details?.cities?.Countries?.name ?? null);

  const actualNameCity = user?.details?.cities?.name;

  const [cityValue, setCityValue] = useState<string | null>(actualNameCity ?? null);

  const [selectedCityId, setSelectedCityId] = useState<null | string>(user?.details?.cities?.id ?? null);

  const saveFn = api.cities.create.useMutation();

  const { data: dataCountries } = api.countries.getAll.useQuery() as {
    data: Countries[] | null;
  };

  const updateUser = api.users.update.useMutation();

  const { data: userExtraFields } = api.userExtraField.getAll.useQuery();

  const { data: cities } = api.cities.getCityByCountryId.useQuery(IdCountry ?? '');

  const [newCity, setNewCity] = useState<null | string>(null);

  const NewCityApiGoogle = (newCity: string) => {
    const city = newCity || '';
    const country = NameCountry || '';
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
    const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(city + ' ' + country)}&key=${apiKey}`;

    return fetch(apiUrl)
      .then((response) => response.json())
      .then((data) => {
        if (data.status === 'OK' && data.results.length > 0) {
          const result = data.results[0];
          const formattedAddress = result.formatted_address;
          const location = result.geometry.location;
          const latitude = location.lat;
          const longitude = location.lng;

          return { formattedAddress, latitude, longitude };
        } else {
          throw new Error('No se encontraron resultados.');
        }
      })
      .catch((error) => {
        console.error('Error al obtener datos de geocodificación:', error);
        throw error;
      });
  };

  useEffect(() => {
    if (valuesExtraFromIdeas) {
      setExtraField(
        valuesExtraFromIdeas?.map((val) => {
          return {
            userExtraFieldId: val.userExtraFieldId,
            id: val.id,
            userId: val.userId,
            value: val.value,
            type: userExtraFields?.find((item) => item.id === val.ideaExtraFieldId)?.type
          } as ExtraFieldsCreate;
        })
      );
    }
  }, [valuesExtraFromIdeas, userExtraFields]);

  const doSeveNewCity = async () => {
    if (newCity && IdCountry) {
      const NewData = await NewCityApiGoogle(newCity);
      const newCt = cities?.find((city) => city.name.toUpperCase() === NewData.formattedAddress.toUpperCase());
      if (newCt) {
        doSave();
        return null;
      }
      try {
        const createdCity = await saveFn.mutateAsync({
          name: NewData.formattedAddress,
          country: IdCountry,
          latitude: NewData.latitude.toString(),
          longitude: NewData.longitude.toString()
        });

        doSave(createdCity.id);
      } catch (error) {
        toggleToast(t('create_city_error'));
        console.error(error);
      }
    } else {
      doSave();
    }
  };

  const doSave = (IdNewCity?: string) => {
    updateUser
      .mutateAsync({
        id: user!.id,
        email: state.email,
        details: {
          firstName: state.details?.firstName ?? '',
          firstLastName: state.details?.firstLastName ?? '',
          secondLastName: state.details?.secondLastName ?? '',
          cityId: IdNewCity ?? selectedCityId ?? undefined
        },
        extraFields: extraField.map((extra) => {
          return {
            id: extra.id,
            userExtraFieldId: extra.userExtraFieldId,
            userId: extra.userId,
            cityId: selectedCityId,
            value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
          };
        })
      })
      .catch((err) => toggleToast(err as string))
      .finally(() => router.reload());
  };

  useEffect(() => {
    if (user) {
      dispatch({
        type: 'init',
        email: user.email ?? '',
        details: user.details ?? {}
      });
    }
  }, [user]);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const updateName = (val: string) => {
    dispatch({ type: 'change_name', details: { firstName: val } });
  };
  const updateFirstLastName = (val: string) => {
    dispatch({ type: 'change_firstLastName', details: { firstLastName: val } });
  };
  const updateSecondLastName = (val: string) => {
    dispatch({ type: 'change_secondLastName', details: { secondLastName: val } });
  };
  const updateEmail = (val: string) => {
    dispatch({ type: 'change_email', email: val });
  };

  const updateCountry = (event: React.SyntheticEvent, newValue: Countries | null) => {
    setIdCountry(newValue?.id ?? '');
    setNameCountry(newValue?.name ?? '');
    setCityValue('');
  };

  const updateCity = (event: React.SyntheticEvent, value: string) => {
    const selectedCity = cities?.find((city) => city.name.toUpperCase() === value.toUpperCase());
    setCityValue(value ?? '');
    if (selectedCity) {
      setSelectedCityId(selectedCity.id);
      setNewCity(null);
    } else {
      actualNameCity !== value && setNewCity(value);
    }
  };

  const handleSaveClick = () => {
    let hasEmptyRequiredField = false;

  if (userExtraFields && extraField) {
    userExtraFields.forEach((extra) => {
      if (extra.required) {
        const requiredExtraField = extraField.find((value) => value.userExtraFieldId === extra.id);
        if (!requiredExtraField || !requiredExtraField.value) {
          console.log(`El campo extra requerido con ID ${extra.id} no tiene un valor.`);
          hasEmptyRequiredField = true;
        }
      }
    });
  }

  if (hasEmptyRequiredField || !IdCountry || (!selectedCityId && !newCity)) {
    setOpenFlash(true);
    return;
  }
    doSeveNewCity().catch((error) => {
      toggleToast(t('create_city_error'));
      console.error(error);
    });
  };

  return (
    <>
     {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
      <InputText id={'user-username-inpt'} title={t('username')} type={'text'} required defaultValue={user?.name ?? ''} disabled />
      <InputText
        className="max-sm: justify-center"
        id={'user-email-inpt'}
        title={t('email')}
        type={'email'}
        required
        defaultValue={user?.email ?? ''}
        onChange={updateEmail}
      />
      <InputText
        className="max-sm: justify-center"
        id={'user-firstName-inpt'}
        title={t('name')}
        type={'text'}
        defaultValue={user?.details?.firstName ?? ''}
        onChange={updateName}
      />
      <InputText
        className="max-sm: justify-center"
        id={'user-firstLastName-inpt'}
        title={t('lastname')}
        type={'text'}
        defaultValue={user?.details?.firstLastName ?? ''}
        onChange={updateFirstLastName}
      />
      <InputText
        className="max-sm: justify-center"
        id={'user-secondLastName-inpt'}
        title={t('second-lastname')}
        type={'text'}
        defaultValue={user?.details?.secondLastName ?? ''}
        onChange={updateSecondLastName}
      />

      <TitleRequired id="user-country-inpt" title={t('country')} required />
      <Autocomplete
        id="country-select-demo"
        value={dataCountries?.find((country) => country.id === IdCountry) ?? null}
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
      {user &&
        userExtraFields?.map((extra) => {
          return (
            <div  key={`extraField-${extra.id}`} className='my-3'>
            <ExtraFieldDisplay
              options={extra.options ?? ''}
              id={extra.id}
              type={extra.type}
              title={extra.title}
              require={extra.required}
              onChange={(value) =>
                setExtraField((prev) => [
                  ...prev.filter((it) => it.userExtraFieldId !== extra.id),
                  {
                    userExtraFieldId: extra.id,
                    userId: user.id,
                    id: valuesExtraFromIdeas?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '',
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
      <div className="flex w-full justify-end">
        <Button classButton="text-white" label={t('save')} onClick={handleSaveClick} />
      </div>
    </>
  );
};

export default withSnackbar(AccountSettings);
