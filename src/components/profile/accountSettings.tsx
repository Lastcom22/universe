/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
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
import { fetchNewCityData } from '@/utils/geocode/apiService';
import LoadingCircle from '../ui-component/LoadingCircle';
import { type EdgeConfig } from '@/types/edge_config';
import { stripHtml } from '@/pages/admin/ideas';

interface ExtraFieldsCreate {
  userExtraFieldId: string;
  value: string;
  type: ExtraFieldType;
  userId: string;
  id: string;
}
interface UserState {
  email?: string;
  name?: string;
  details?: Partial<UserDetails>;
}
interface StateAction extends UserState {
  type: 'change_email' | 'change_name' | 'init' | 'change_firstLastName' | 'change_secondLastName' | 'change_userName';
}
function reducer(state: UserState, action: StateAction) {
  switch (action.type) {
    case 'change_email': {
      return {
        ...state,
        email: action.email
      };
    }
    case 'change_userName': {
      return {
        ...state,
        name: action.name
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
        name: action.name,
        details: action.details
      };
    }
  }
}

interface Props {
  user?: User & { details?: (UserDetails & { cities?: (Cities & { Countries?: Countries | null }) | null }) | null };
  settings: EdgeConfig;
}

const AccountSettings = ({ user, settings, toggleToast }: Props & WithSnackbarProps) => {
  //setings
  const readonlyLogin = settings.profile.readonly_login_field_on_profile === 'true';
  const readonlyNameAndLastName = settings.profile.readonly_name_and_last_name_profile === 'true';
  const readonlyLocation = settings.profile.readonly_location_on_profile === 'true'; 
  const typeLogin = settings.login.type;
  const geoname = settings.login.geoname === 'true';
  const allMandatoryfield = settings.login.make_all_fillable_fields_mandatory === 'true';


  const t = useTranslations('Edit');
  const [state, dispatch] = useReducer(reducer, {
    email: '',
    name: '',
    details: {}
  });
  const router = useRouter();
  const [openFlash, setOpenFlash] = useState(false);

  const { data: valuesExtraFromUser } = api.valueExtraField.getFromUser.useQuery({ userId: user?.id ?? '' });

  const [extraField, setExtraField] = useState<ExtraFieldsCreate[]>([]);

  const [isLoading, setIsLoading] = useState(false);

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

  useEffect(() => {
    if (valuesExtraFromUser) {
      setExtraField(
        valuesExtraFromUser?.map((val) => {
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
  }, [valuesExtraFromUser, userExtraFields]);

  const doSeveNewCity = async () => {
    if (newCity && IdCountry) {
      const NewData = await fetchNewCityData(newCity, NameCountry ?? '', geoname);
      const newCt = cities?.find((city) => city.name.toUpperCase() === NewData.formattedAddress.toUpperCase());
      if (newCt) {
        doSave(newCt.id);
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
        name: stripHtml(state.name ?? ''),
        details: {
          firstName: stripHtml(state.details?.firstName ?? ''),
          firstLastName: stripHtml(state.details?.firstLastName ?? ''),
          secondLastName: stripHtml(state.details?.secondLastName ?? ''),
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
        name: user.name ?? '',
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

  const updateUserName = (val: string) => {
    dispatch({ type: 'change_userName', name: val });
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
          if (!requiredExtraField || !requiredExtraField.value || requiredExtraField.value === '<p><br></p>') {
            console.log(`El campo extra requerido con ID ${extra.id} no tiene un valor.`);
            hasEmptyRequiredField = true;
          }
        }
      });
    }

    if (hasEmptyRequiredField || !IdCountry || (!selectedCityId && !newCity) || !state.email || !state.name) {
      setOpenFlash(true);
      return;
    }
    if (allMandatoryfield) {
        if(!state.details?.firstLastName || !state.details?.firstName || !state.details?.secondLastName) {
          setOpenFlash(true);
          return;
        }
    }
    setIsLoading(true);

    doSeveNewCity().catch((error) => {
      toggleToast(t('create_city_error'));
      console.error(error);
      setIsLoading(false);
    });
  };

  return (
    <>
      {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
      <InputText
        id={'user-username-inpt'}
        title={t('username')}
        onChange={readonlyLogin && typeLogin === 'username' ? undefined : updateUserName}
        type={'text'}
        required
        defaultValue={user?.name ?? ''}
        disabled={readonlyLogin && typeLogin === 'username'}
      />
      <InputText
        className="max-sm: justify-center"
        id={'user-email-inpt'}
        title={t('email')}
        type={'email'}
        required
        disabled={readonlyLogin && typeLogin === 'email'}
        defaultValue={user?.email ?? ''}
        onChange={readonlyLogin && typeLogin === 'email' ? undefined : updateEmail}
      />
      <InputText
        className="max-sm: justify-center"
        id={'user-firstName-inpt'}
        required={allMandatoryfield}
        title={t('name')}
        disabled={readonlyNameAndLastName}
        type={'text'}
        defaultValue={user?.details?.firstName ?? ''}
        onChange={readonlyNameAndLastName ? undefined : updateName}
      />
      <InputText
        className="max-sm: justify-center"
        required={allMandatoryfield}
        id={'user-firstLastName-inpt'}
        title={t('lastname')}
        disabled={readonlyNameAndLastName}
        type={'text'}
        defaultValue={user?.details?.firstLastName ?? ''}
        onChange={readonlyNameAndLastName ? undefined : updateFirstLastName}
      />
      <InputText
        className="max-sm: justify-center"
        id={'user-secondLastName-inpt'}
        required={allMandatoryfield}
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
        disabled={readonlyLocation}
        getOptionLabel={(option) => option.name}
        onChange={readonlyLocation ? undefined : updateCountry}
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
        disabled={readonlyLocation}
        sx={{ mb: 5 }}
        onInputChange={readonlyLocation ? undefined : updateCity}
        autoHighlight
        renderInput={(params) => <TextField {...params} />}
      />
      {user &&
        userExtraFields?.map((extra) => {
          return (
            <div key={`extraField-${extra.id}`} className="my-3">
              <ExtraFieldDisplay
                options={extra.options ?? ''}
                id={extra.id}
                type={extra.type}
                title={extra.title}
                descripcion={extra.description}
                require={extra.required}
                onChange={(value) =>
                  setExtraField((prev) => [
                    ...prev.filter((it) => it.userExtraFieldId !== extra.id),
                    {
                      userExtraFieldId: extra.id,
                      userId: user.id,
                      id: valuesExtraFromUser?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '',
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
      {isLoading && <LoadingCircle />}
    </>
  );
};

export default withSnackbar(AccountSettings);
