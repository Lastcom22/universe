import { useState, type ChangeEvent } from 'react';
import { Checkbox, FormControlLabel, TextField } from '@mui/material';
import { signIn } from 'next-auth/react';
import { type Provider } from 'next-auth/providers';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { Typography } from '@mui/material';
import { useRouter } from 'next/router';

interface Props {
  provider: Provider;
}

const CredentialsLogin = ({ provider }: Props) => {
  const t = useTranslations('Login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const router = useRouter();

  const doLogin = () => {
    const isValid = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);
    if (!isValid) {
      setEmailError('Invalid email');
      return;
    }
    signIn(provider.id, {
      email,
      password,
      redirect: false
    })
    .then((response) => {
      console.log(response);
      if (response?.error) {
        console.error(response.error);
      } else {
        router.push('/').catch((err) => console.log(err));
      }
    })
    .catch((err) => console.error(err));
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.currentTarget;
    setEmail(value);
  };

  return (
    <>
      <div>
        <div className="pb-1">
          <div className="flex w-full flex-col gap-3">
            <div>
              <label htmlFor={t('Email')} className="mb-2 block text-sm font-bold text-gray-700">
                <abbr title={t('necessary')} className="required cursor-help">
                  *
                </abbr>
                {t('Email')}
              </label>
              <TextField
                value={email}
                onChange={handleEmailChange}
                className="w-full"
                error={!!emailError}
                helperText={emailError}
                required={true}
                InputProps={{
                  style: {
                    height: '35px'
                  }
                }}
              />
            </div>
            <div>
              <label htmlFor={t('password')} className="mb-1 block text-sm font-bold text-gray-700">
                <abbr title="necesario" className="cursor-help">
                  *
                </abbr>
                {t('password')}
              </label>
              <TextField
                value={password}
                className="w-full"
                onChange={(e) => setPassword(e.target.value)}
                required={true}
                InputProps={{
                  style: {
                    height: '35px'
                  }
                }}
              />
            </div>
          </div>
          <FormControlLabel
            control={<Checkbox size="small" />}
            label={
              <Typography variant="body2" style={{ fontSize: '12px' }}>
                {t('remember')}
              </Typography>
            }
          />
        </div>
        <Link href={'x'} className="flex justify-end p-1 text-xs text-secondary">
          {t('forgottenPass')}
        </Link>
        <Button classButton="text-white w-full mt-2 h-10" label="Sign in" onClick={doLogin} />
        <Divider className="mt-3" />
        <div className="flex justify-between bg-gray-100 p-3">
          <p className="font-bold">{t('createAccount')}</p>
          <Link href={'/users/sign_up'} className="text-sm text-secondary">
            {t('register')}
          </Link>
        </div>
      </div>
    </>
  );
};

export default CredentialsLogin;
