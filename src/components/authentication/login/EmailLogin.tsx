import { useState, type ChangeEvent } from 'react';
import { Checkbox, FormControlLabel, TextField } from '@mui/material';
import { signIn } from 'next-auth/react';
import { type Provider } from 'next-auth/providers';
import Button from '@/components/ui-component/Button';

interface Props {
  provider: Provider;
}

const EmailLogin = ({ provider }: Props) => {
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
        <div className="pb-4">
          <div className="flex w-full flex-col gap-4">
            <TextField value={email} onChange={handleEmailChange} placeholder={'Email'} error={!!emailError} helperText={emailError} />
            <TextField value={''} placeholder={'Contraseña'} />{' '}
          </div>
          <FormControlLabel
            control={
              <Checkbox size='small' />
            }
            label="Remember me"
          />
        </div>

        <Button classButton='text-white w-full' label="Sign in" onClick={doLogin}  />
      </div>
    </>
  );
};

export default EmailLogin;
