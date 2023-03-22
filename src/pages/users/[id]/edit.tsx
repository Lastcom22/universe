/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ReactElement, useEffect, useReducer } from 'react';
import { useSession } from 'next-auth/react';
import { type UserDetails } from '@prisma/client';
import Layout from '@/layout/index';
import { api } from '@/utils/api';
import Button from '@/components/ui-component/Button';
import Loader from '@/components/ui-component/Loader';
import InputText from '@/components/ui-component/InputText';
import { useRouter } from 'next/router';
interface UserState {
  email?: string;
	details?: Partial<UserDetails>
}
interface StateAction extends UserState {
  type: 'change_email' | 'change_name' | 'init' | 'change_firstLastName' | 'change_secondLastName';
}
function reducer(state: UserState, action: StateAction) {
  console.log(action);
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
				details: {...state.details, firstName: action.details?.firstName}
      };
    }
		case 'change_firstLastName': {
      return {
        ...state,
				details: {...state.details, firstLastName: action.details?.firstLastName}
      };
    }
		case 'change_secondLastName': {
      return {
        ...state,
				details: {...state.details, secondLastName: action.details?.secondLastName}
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

const Edit = () => {
	const router = useRouter();
	const id = router.query.id
  const [state, dispatch] = useReducer(reducer, {
    email: '',
    details: {}
  });
  const { data } = useSession();
  const user = data?.user;

  const { data: userData, isLoading, error } = api.users.get.useQuery({id: id as string});
  const updateUser = api.users.update.useMutation();

  useEffect(() => {
		if (!isLoading && userData && !error) {
			dispatch({ 
				type: 'init', 
				email: userData?.email ?? '',
				details: userData?.details ?? {}
			});
		}
  }, [userData, isLoading, error]);

  const updateName = (val: string) => {
    dispatch({ type: 'change_name', details: {firstName: val} });
  };
  const updateFirstLastName = (val: string) => {
    dispatch({ type: 'change_firstLastName', details: {firstLastName: val} });
  };
	const updateSecondLastName = (val: string) => {
    dispatch({ type: 'change_secondLastName', details: {secondLastName: val} });
  };
  const updateEmail = (val: string) => {
    dispatch({ type: 'change_email', email: val });
  };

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
	if (error) {
		router.push("/notFound").catch((err) => console.error(err))
	}

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="w-1/2">
        <ul className="mb-5 flex list-none gap-1">
          <li className="px-5">Cuenta</li>
          <li className="px-5">Perfil</li>
          <li className="px-5">Idioma</li>
        </ul>
        <div className="w-full">
          <InputText
            id={'user-username-inpt'}
            label="Nombre de usuario"
            type={'text'}
            required
            defaultValue={user?.name ?? ''}
            disabled
          />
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
					<div className='flex w-full justify-end'>
          	<Button label="Guardar cambios" onClick={doSave} />
					</div>
        </div>
      </div>
    </>
  );
};

Edit.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};
export default Edit;
