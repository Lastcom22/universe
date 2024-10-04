/* eslint-disable @typescript-eslint/no-floating-promises */
import { useState, type ChangeEvent, useMemo } from 'react';
import { TextField } from '@mui/material';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { useRouter } from 'next/router';
import FlashMessage from '@/utils/flash-messages/messages';
import { api } from '@/utils/api';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';

const ChangePassword = ({ sendNotifications }: WithNotificationProps) => {
  const t = useTranslations('changePassword');
  const [errors, setErrors] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const router = useRouter();
  const [openFlash, setOpenFlash] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const { data: userFound } = api.users.userFound.useQuery({
    email: email
  });

  const validations = () => {
    const isValid = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);
    if (!isValid) {
      setEmailError(t('InvalidEmail'));
      setErrors(t('InvalidEmail'));
      setOpenFlash(true);
      return false;
    } else if (!userFound) {
      setErrors(t('userNotFound'));
      setOpenFlash(true);
      return false;
    } else if (userFound && userFound.isSSO) {
      setErrors(t('isSso'));
      setOpenFlash(true);
      return false;
    } else {
      return true;
    }
  };

  const sendEmail = api.users.createTokenChangePassword.useMutation();

  const doSend = () => {
    setIsLoading(true);
    if (validations()) {
      sendEmail
        .mutateAsync({
          email
        })
        .then(() => {
          router.push('/login?emailChangePassword=true');
          sendNotifications();
        })
        .catch((err) => console.log(err));
    }
    setIsLoading(false);
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.currentTarget;
    setEmail(value);
    setEmailError('');
  };

  return (
    <>
      <div>
        <div className="pb-1">
          <div className="flex w-full flex-col gap-3">
            {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={errors} />}
            <div>
              <p>{t('desc')}</p>
            </div>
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
          </div>
        </div>
        <Button classButton="text-white w-full mt-4 h-10" disabled={isLoading} label={t('send')} onClick={doSend} />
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

export default withNotification(ChangePassword);
