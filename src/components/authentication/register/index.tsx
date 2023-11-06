import InputText from '@/components/ui-component/InputText';
import { useState } from 'react';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';

const Register = () => {
  const t = useTranslations('Login');
  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    passwordConfirm: '',
    name: '',
    lastName: '',
    country: '',
    city: '',
    lang: '',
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
  });

  const onChangeValue = (e: HTMLInputElement) =>{
    setFormValues({ ...formValues, [e.name]: e.value });
    console.log(formValues)
  } 
  

  return (
    <div className="flex mt-5 w-80 items-center justify-center lg:w-1/2">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('title')}</h2>
        <Divider className="mb-5" />
        <div>
          <InputText
            className="max-sm: justify-center"
            id={'user-email-inpt'}
            name='email'
            title={t('email')}
            type={'email'}
            required
            value={formValues.email}
            onChange={onChangeValue}
          />
           <InputText id={'user-username-inpt'}
            title={t('password')} 
            type={'password'} 
            required 
            name='password'
            onChange={onChangeValue}
            value={formValues.password} />
          <InputText
            className="max-sm: justify-center"
            id={'user-passwordConfirm-inpt'}
            title={t('passwordConfirm')}
            type={'password'}
            onChange={onChangeValue}
            name='passwordConfirm'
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
          <InputText
            className="max-sm: justify-center"
            id={'user-firstLastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={formValues.country}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-firstLastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={formValues.city}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-secondLastName-inpt'}
            title={t('second-lastname')}
            type={'text'}
            defaultValue={formValues.lang}
          />
        </div>
      </div>
    </div>
  );
};
export default Register;
