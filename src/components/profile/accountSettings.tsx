/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import { api } from '@/utils/api';
import { ExtraFieldType, type User, type UserDetails } from '@prisma/client';
import { type SyntheticEvent, useEffect, useReducer, useState } from 'react';
import Button from '@/components/ui-component/Button';
import { Autocomplete, type AutocompleteRenderInputParams, Checkbox, FormControlLabel, TextField } from '@mui/material';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';

interface extraFieldsCreate {
  userExtraFieldId: string,
  value: string,
  type: ExtraFieldType,
  userId: string,
  id: string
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
  user?: User & { details: UserDetails | null };
}

const AccountSettings = ({ user, toggleToast }: Props & WithSnackbarProps) => {
  const [state, dispatch] = useReducer(reducer, {
    email: '',
    details: {}
  });

  const updateUser = api.users.update.useMutation();

  const { data: userExtraFields } = api.userExtraField.getAll.useQuery();
  const { data: valuesExtraFromIdeas } = api.valueExtraField.getFromUser.useQuery({ userId: user?.id ?? '' })
  const createFieldMutation = api.valueExtraField.editForUser.useMutation();

  const [ extraField ,setExtraField ] = useState<extraFieldsCreate[]>([]);

  useEffect(() => {
    if (valuesExtraFromIdeas) {
      setExtraField(valuesExtraFromIdeas?.map((val) => { return { userExtraFieldId: val.userExtraFieldId, id: val.id, userId: val.userId , value: val.value, type: userExtraFields?.find((item) => item.id === val.ideaExtraFieldId)?.type } as extraFieldsCreate }))
    }
  }, [valuesExtraFromIdeas, userExtraFields])

  const doSave = () => {
    updateUser.mutateAsync({
      id: user!.id,
      email: state.email,
      details: {
        firstName: state.details?.firstName ?? '',
        firstLastName: state.details?.firstLastName ?? '',
        secondLastName: state.details?.secondLastName ?? ''
      }
    }).then(() => createFields()).catch((err )=> toggleToast(err as string))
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

  const createFields = () => {
    createFieldMutation.mutateAsync(
      extraField.map((extra) => {
        return {
          id: extra.id,
          userExtraFieldId: extra.userExtraFieldId,
          userId: extra.userId,
          value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
        }
      })
    ).catch((err) => toggleToast(err as string))
  };

  return (
    <>
      <InputText id={'user-username-inpt'} title="Nombre de usuario" type={'text'} required defaultValue={user?.name ?? ''} disabled />
      <InputText
        id={'user-email-inpt'}
        title="Correo electrónico"
        type={'email'}
        required
        defaultValue={state?.email ?? ''}
        onChange={updateEmail}
      />
      <InputText
        id={'user-firstName-inpt'}
        title="Nombre"
        type={'text'}
        defaultValue={state?.details?.firstName ?? ''}
        onChange={updateName}
      />
      <InputText
        id={'user-firstLastName-inpt'}
        title="Primer Apellido"
        type={'text'}
        defaultValue={state?.details?.firstLastName ?? ''}
        onChange={updateFirstLastName}
      />
      <InputText
        id={'user-secondLastName-inpt'}
        title="Segundo Apellido"
        type={'text'}
        defaultValue={state?.details?.secondLastName ?? ''}
        onChange={updateSecondLastName}
      />
      {user && <div className="mb-2 border-b">
        {userExtraFields?.map((extra) => {
          if (extra.type === ExtraFieldType.STRING || extra.type === ExtraFieldType.NUMBER) {
            return <InputText key={`extraField-${extra.id}`} type={extra.type === ExtraFieldType.STRING ? "search" : "number"} title={extra.title} required={extra.required} onChange={(val) => setExtraField((prev) => [...prev.filter(it => it.userExtraFieldId !== extra.id), { userExtraFieldId: extra.id, userId: user.id, id: valuesExtraFromIdeas?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '', value: val as string, type: extra.type === ExtraFieldType.STRING ? ExtraFieldType.STRING : ExtraFieldType.NUMBER }])} id={`extra-field-${extra.id}`} placeholder={extra.placeholder ?? ''} value={extraField.find((it) => it.userExtraFieldId === extra.id)?.value} />
          }
          if (extra.type === ExtraFieldType.BOOLEAN) {
            return <FormControlLabel key={`extraField-${extra.id}`} control={<Checkbox onChange={(_, checked) => setExtraField((prev) => [...prev.filter((it) => it.userExtraFieldId !== extra.id), { userExtraFieldId: extra.id, userId: user?.id ?? '', id: valuesExtraFromIdeas?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '', value: checked ? "true" : "false", type: ExtraFieldType.BOOLEAN }])} value={extraField.find((it) => it.userExtraFieldId === extra.id)?.value === "true"} />} label={extra.title} />
          }
          if (extra.type === ExtraFieldType.AUTOCOMPLETE) {
            return <Autocomplete
            key={`extraField-${extra.id}`}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="options" />} 
            options={extra.options?.split(",").map((it) => it.trim()) ?? []} 
            title={extra.title} 
            onChange={(event: SyntheticEvent, value: string | null) => setExtraField((prev) => [...prev.filter(it => it.userExtraFieldId !== extra.id), { userExtraFieldId: extra.id, userId: user.id, id: valuesExtraFromIdeas?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '', value: value ?? '', type: ExtraFieldType.AUTOCOMPLETE }])} 
            id={`extra-field-${extra.id}`} 
            placeholder={extra.placeholder ?? ''} 
            value={extraField.find((it) => it.userExtraFieldId === extra.id)?.value} />
          }
        })}
      </div> }
      <div className="flex w-full justify-end">
        <Button classButton='text-white' label="Guardar cambios" onClick={() => doSave()} />
      </div>
    </>
  );
};

export default withSnackbar(AccountSettings);
