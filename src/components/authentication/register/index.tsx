import InputText from '@/components/ui-component/InputText';
import { useState } from 'react';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';

const Register = () => {
  const t = useTranslations('Login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [lang, setLang] = useState('');
  return (
    <div className="flex mt-5 w-80 items-center justify-center lg:w-1/2">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('title')}</h2>
        <Divider className="mb-5" />
        <div>
          <InputText
            className="max-sm: justify-center"
            id={'user-email-inpt'}
            title={t('email')}
            type={'email'}
            required
            defaultValue={email}
          />
           <InputText id={'user-username-inpt'} title={t('username')} type={'text'} required defaultValue={password} />
          <InputText
            className="max-sm: justify-center"
            id={'user-firstName-inpt'}
            title={t('name')}
            type={'text'}
            defaultValue={passwordConfirm}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-firstLastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={name}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-firstLastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={lastName}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-firstLastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={country}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-firstLastName-inpt'}
            title={t('lastname')}
            type={'text'}
            defaultValue={city}
          />
          <InputText
            className="max-sm: justify-center"
            id={'user-secondLastName-inpt'}
            title={t('second-lastname')}
            type={'text'}
            defaultValue={lang}
          />
        </div>
      </div>
    </div>
  );
};
export default Register;
