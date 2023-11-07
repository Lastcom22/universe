import { useState, type ChangeEvent } from 'react';
import { Checkbox, FormControlLabel, TextField } from '@mui/material';
import { signIn } from 'next-auth/react';
import { type Provider } from 'next-auth/providers';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { Typography } from '@mui/material';

interface Props {
  provider: Provider;
}

const EmailLogin = ({ provider }: Props) => {
  const t = useTranslations('Login');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const doLogin = () => {
    signIn(provider.id, {
      email
    }).catch((err) => console.error(err));
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.currentTarget;
    // here we validate that value is a valid email
    const isValid = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value);
    if (!isValid) {
      setEmailError('Invalid email');
    } else {
      // update email
      setEmail(value);
      setEmailError('');
    }
  };

  return (
    <>
      <div>
        <div className="pb-1">
          <div className="flex w-full flex-col gap-3">
            <div>
              <label htmlFor={t('Email')} className="mb-2 block text-sm font-bold text-gray-700">
                <abbr title={t('necessary')} className="cursor-help required">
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
                  },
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
                value={''}
                className="w-full"
                required={true}
                InputProps={{
                  style: {
                    height: '35px'
                  },
                }} />
            </div>
          </div>
          <FormControlLabel
            control={<Checkbox size="small" />}
            label={<Typography variant="body2" style={{ fontSize: '12px' }}>
              {t('remember')}
            </Typography>}
          />
        </div>
        <Link href={'x'} className="flex text-secondary text-xs justify-end p-1">
          {t('forgottenPass')}
        </Link>
        <Button classButton="text-white w-full mt-2 h-10" label="Sign in" onClick={doLogin} />
        <Divider className="mt-3" />
        <div className="flex justify-between p-3 bg-gray-100">
          <p className='font-bold'>{t('createAccount')}</p>
          <Link href={'/users/sign_up'} className="text-secondary text-sm">
            {t('register')}
          </Link>
        </div>
      </div>
    </>
  );
};

export default EmailLogin;
