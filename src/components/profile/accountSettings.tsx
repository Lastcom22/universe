/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import { api } from '@/utils/api';
import { type User, type UserDetails } from '@prisma/client';
import { useEffect, useReducer } from 'react';
import Button from '@/components/ui-component/Button';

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

const AccountSettings = ({ user }: Props) => {
  const [state, dispatch] = useReducer(reducer, {
    email: '',
    details: {}
  });

  const updateUser = api.users.update.useMutation();

  const doSave = () => {
    updateUser.mutate({
      id: user!.id,
      email: state.email,
      details: {
        firstName: state.details?.firstName ?? '',
        firstLastName: state.details?.firstLastName ?? '',
        secondLastName: state.details?.secondLastName ?? ''
      }
    });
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

  return (
    <>
      <InputText id={'user-username-inpt'} label="Nombre de usuario" type={'text'} required defaultValue={user?.name ?? ''} disabled />
      <InputText
        id={'user-email-inpt'}
        label="Correo electrónico"
        type={'email'}
        required
        defaultValue={state?.email ?? ''}
        onChange={updateEmail}
      />
      <InputText
        id={'user-firstName-inpt'}
        label="Nombre"
        type={'text'}
        defaultValue={state?.details?.firstName ?? ''}
        onChange={updateName}
      />
      <InputText
        id={'user-firstLastName-inpt'}
        label="Primer Apellido"
        type={'text'}
        defaultValue={state?.details?.firstLastName ?? ''}
        onChange={updateFirstLastName}
      />
      <InputText
        id={'user-secondLastName-inpt'}
        label="Segundo Apellido"
        type={'text'}
        defaultValue={state?.details?.secondLastName ?? ''}
        onChange={updateSecondLastName}
      />
      <div className="flex w-full justify-end">
        <Button classButton='text-white' label="Guardar cambios" onClick={doSave} />
      </div>
    </>
  );
};

export default AccountSettings;
