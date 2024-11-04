import { useState, type ChangeEvent, useMemo, useEffect } from 'react';
import { TextField } from '@mui/material';
import { signIn } from 'next-auth/react';
import { type Provider } from 'next-auth/providers';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { useRouter } from 'next/router';
import FlashMessage from '@/utils/flash-messages/messages';
import type { EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

interface Props {
  provider: Provider;
  settings: EdgeConfig['login'];
}

const CredentialsLogin = ({ provider, settings }: Props) => {
  const t = useTranslations('Login');
  const [errors, setErrors] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [userName, setUserName] = useState('');
  const [userNameError, setUserNameError] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const router = useRouter();
  const [openFlash, setOpenFlash] = useState(false);
  const [redirect, setRedirect] = useState('/');

  const { emailChangePassword } = router.query;
  //settings
  const register_required = settings.require_register === 'true';
  const userTypeLogin = settings.type === 'username';
  const textInLogin = settings.sign_in_message;

  useEffect(() => {
    const { redirect_to } = router.query;
    setRedirect(redirect_to as string);
  }, [router.query]);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const doLogin = () => {
    if (userTypeLogin) {
      const isValidUsername = /^[A-Za-z0-9_-]+( [A-Za-z0-9_-]+)*$/.test(userName) && !userName.includes('@');
      if (!isValidUsername) {
        setUserNameError(t('InvalidUserName'));
        return;
      }
    } else {
      const isValid = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);
      if (!isValid) {
        setEmailError(t('InvalidEmail'));
        return;
      }
    }

    if (password.length <= 0) {
      setPasswordError(t('requiredPassword'));
      return;
    }
    signIn(provider.id, {
      email: userTypeLogin ? userName : email,
      password,
      redirect: false
    })
      .then((response) => {
        if (response?.error) {
          setErrors(response.error);
          setOpenFlash(true);
        } else {
          router.push(redirect).catch((err) => console.log(err));
        }
      })
      .catch((err) => console.error(err));
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.currentTarget;
    setEmail(value);
    setEmailError('');
  };

  const handleUserNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.currentTarget;
    setUserName(value);
    setUserNameError('');
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    setPassword(value);
    setPasswordError('');
  };

  const clientWithMessage =
    env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hotusa' || env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_PackagingInnovationHub';

  const newMessageMigrations = clientWithMessage && errors === 'notmatchPassword';

  return (
    <>
      <div>
        <div className="pb-1">
          {emailChangePassword && (
            <FlashMessage onClose={() => setOpenFlash(false)} open severity="info" message={t('sendEmailChangePassword')} />
          )}
          <div className="flex w-full flex-col gap-3">
            {openFlash && (
              <FlashMessage
                onClose={() => setOpenFlash(false)}
                open
                message={
                  newMessageMigrations
                    ? ((
                        <>
                          Estamos actualizando la plataforma, si estás accediendo y te da error la contraseña, haz clic en este enlace para
                          reestablecerla.
                          <Link href="/users/password/new" className="p-1 text-xs text-secondary">
                            Actualizar Contraseña
                          </Link>
                        </>
                      ) as unknown as string)
                    : t(errors)
                }
              />
            )}
            {userTypeLogin ? (
              <div>
                <label htmlFor={t('userName')} className="mb-2 block text-sm font-bold text-gray-700">
                  <abbr title={t('necessary')} className="required cursor-help">
                    *
                  </abbr>
                  {t('userName')}
                </label>
                <TextField
                  value={userName}
                  onChange={handleUserNameChange}
                  className="w-full hover:bg-inherit"
                  type="text"
                  error={!!userNameError}
                  helperText={userNameError}
                  size="small"
                />
              </div>
            ) : (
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
                  className="w-full hover:bg-inherit"
                  type="text"
                  error={!!emailError}
                  helperText={emailError}
                  size="small"
                />
              </div>
            )}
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
                type="password"
                onChange={handlePasswordChange}
                required={true}
                error={!!passwordError}
                helperText={passwordError}
                size="small"
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <Link href={'/users/password/new'} className="p-1 text-xs text-secondary">
            {t('forgottenPass')}
          </Link>
        </div>
        <Button classButton="text-white w-full mt-4 h-10" label="Sign in" onClick={doLogin} />
        <Divider className="mt-3" />
        {textInLogin && <p className="my-2">{textInLogin}</p>}
        {register_required && (
          <div className="flex justify-between bg-gray-100 p-3">
            <p className="font-bold">{t('createAccount')}</p>
            <Link href={'/users/sign_up'} className="text-sm text-secondary">
              {t('register')}
            </Link>
          </div>
        )}
      </div>
    </>
  );
};

export default CredentialsLogin;
