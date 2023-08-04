/* eslint-disable @typescript-eslint/no-non-null-assertion */
import InputText from '@/components/ui-component/InputText';
import { api } from '@/utils/api';
import { ExtraFieldType, type User, type UserDetails } from '@prisma/client';
import { useEffect, useReducer, useState } from 'react';
import Button from '@/components/ui-component/Button';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { useTranslations } from 'next-intl';
import ExtraFieldDisplay from '../ui-component/ExtraFieldDisplay';
interface ExtraFieldsCreate {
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
  const t = useTranslations('Edit');
  const [state, dispatch] = useReducer(reducer, {
    email: '',
    details: {}
  });

  const updateUser = api.users.update.useMutation();

  const { data: userExtraFields } = api.userExtraField.getAll.useQuery();
  const { data: valuesExtraFromIdeas } = api.valueExtraField.getFromUser.useQuery({ userId: user?.id ?? '' })

  const [ extraField ,setExtraField ] = useState<ExtraFieldsCreate[]>([]);

  useEffect(() => {
    if (valuesExtraFromIdeas) {
      setExtraField(valuesExtraFromIdeas?.map((val) => { return { userExtraFieldId: val.userExtraFieldId, id: val.id, userId: val.userId , value: val.value, type: userExtraFields?.find((item) => item.id === val.ideaExtraFieldId)?.type } as ExtraFieldsCreate }))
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
      },
      extraFields: extraField.map((extra) => {
        return {
          id: extra.id,
          userExtraFieldId: extra.userExtraFieldId,
          userId: extra.userId,
          value: extra.type === ExtraFieldType.STRING ? extra.value : extra.value.toString()
        }
      })
    }).catch((err) => toggleToast(err as string))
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
      <InputText id={'user-username-inpt'} title={t('username')} type={'text'} required defaultValue={user?.name ?? ''} disabled />
      <InputText
      className='max-sm: justify-center'
        id={'user-email-inpt'}
        title={t('email')}
        type={'email'}
        required
        defaultValue={state?.email ?? ''}
        onChange={updateEmail}
      />
      <InputText
      className='max-sm: justify-center'
        id={'user-firstName-inpt'}
        title={t('name')}
        type={'text'}
        defaultValue={state?.details?.firstName ?? ''}
        onChange={updateName}
      />
      <InputText
      className='max-sm: justify-center'
        id={'user-firstLastName-inpt'}
        title={t('lastname')}
        type={'text'}
        defaultValue={state?.details?.firstLastName ?? ''}
        onChange={updateFirstLastName}
      />
      <InputText
      className='max-sm: justify-center'
        id={'user-secondLastName-inpt'}
        title={t('second-lastname')}
        type={'text'}
        defaultValue={state?.details?.secondLastName ?? ''}
        onChange={updateSecondLastName}
      />
      {user && userExtraFields?.map((extra) => {
            <ExtraFieldDisplay
            options={extra.options ?? ''}
            id={extra.id}
            key={`extraField-${extra.id}`}
            type={extra.type}
            title={extra.title}
            require={extra.required}
            onChange={(value) => setExtraField((prev) => [...prev.filter(it => it.userExtraFieldId !== extra.id), { userExtraFieldId: extra.id, userId: user.id, id: valuesExtraFromIdeas?.find((item) => item.userExtraFieldId === extra.id)?.id ?? '', value: value as string, type: extra.type }])}
            placeholder={extra.placeholder ?? ''}
            value={extraField.find((it) => it.userExtraFieldId === extra.id)?.value ?? ''} />
          })}
      <div className="flex w-full justify-end">
        <Button classButton='text-white' label={t('save')} onClick={doSave} />
      </div>
      
    </>
  );
};

export default withSnackbar(AccountSettings);
