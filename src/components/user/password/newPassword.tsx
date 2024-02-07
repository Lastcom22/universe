import { useState } from 'react';
import { TextField } from '@mui/material';
import { Divider } from '@mui/material';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { signIn } from 'next-auth/react';
import type { passwordResetTokenWithUser } from '@/pages/users/changePassword/[...params]';
import FlashMessage from '@/utils/flash-messages/messages';

const NewPassword = ({ tokenValidate }: { tokenValidate: passwordResetTokenWithUser }) => {
  const t = useTranslations('changePassword');
  const [errors, setErrors] = useState('');
  const [openFlash, setOpenFlash] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const changePasswordApi = api.users.changePasswordWithToken.useMutation();

  const doSave = () => {
    if (!password) {
      setPasswordError(t('errors.password.required'));
      return;
    }
    if (password.length < 8) {
      setPasswordError(t('errors.password.invalid'));
      return;
    }
    if (!confirmPassword) {
      setConfirmPasswordError(t('errors.passwordConfirm.required'));
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError(t('errors.passwordConfirm.mismatch'));
      return;
    }

    setIsLoading(true);

    changePasswordApi
      .mutateAsync({
        password: password,
        token: tokenValidate.token,
        userId: tokenValidate.userId
      })
      .then(() => {
        signIn('credentials', {
            email: tokenValidate.user.email,
            password,
            redirect: false
          })
          .then((response) => {
            if (response?.error) {
              setErrors(t(response.error));
              setOpenFlash(true)
            } else {
                alert(t('successChangePass'))
              router.push('/').catch((err) => console.log(err));
            }
          })
          .catch((err) => console.error(err));
      })
      .catch((err) => console.log(err));

      setIsLoading(true);
  };

  const changePassword = (val: string) => {
    setPassword(val);
    setPasswordError('');
  };
  const changeConfirmedPassword = (val: string) => {
    setConfirmPassword(val);
    setConfirmPasswordError('');
  };

  return (
    <>
      <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('changePassword')}</h2>
      {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={errors} />}
      <Divider className="mb-5" />
      <div>
        <div className="pb-1">
          <div className="flex w-full flex-col gap-3">
            <div>
              <label htmlFor={t('password')} className="mb-1 block text-sm font-bold text-gray-700">
                <abbr title="necesario" className="cursor-help">
                  *
                </abbr>
                {t('title')}
              </label>
              <TextField
                value={password}
                className="w-full"
                type="password"
                onChange={(e) => changePassword(e.target.value)}
                required={true}
                error={!!passwordError}
                helperText={passwordError}
                size="small"
              />
            </div>
            <div>
              <label htmlFor={t('password')} className="mb-1 block text-sm font-bold text-gray-700">
                <abbr title="necesario" className="cursor-help">
                  *
                </abbr>
                {t('confirmPassword')}
              </label>
              <TextField
                value={confirmPassword}
                className="w-full"
                type="password"
                onChange={(e) => changeConfirmedPassword(e.target.value)}
                required={true}
                error={!!confirmPasswordError}
                helperText={confirmPasswordError}
                size="small"
              />
            </div>
          </div>
        </div>
        <Button classButton="text-white w-full mt-4 h-10" disabled={isLoading} label={t('changePassword')} onClick={doSave} />
      </div>
    </>
  );
};

export default NewPassword;
