import { api } from '@/utils/api';
import { TextField } from '@mui/material';
import type { User, UserDetails } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import Button from '../ui-component/Button';
import Loader from '../ui-component/Loader';
import { comparePasswords } from '@/utils/passwordHash/passwordUtils';
import FlashMessage from '@/utils/flash-messages/messages';
import { type EdgeConfig } from '@/types/edge_config';

const ChangePassword = ({ user, setting }: { user?: User & { details: UserDetails | null }; setting: EdgeConfig }) => {
  //settings
  const passwordValidationChars = setting?.login.password_validation_char || '';

  const t = useTranslations('Edit');
  const [password, setPassword] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [newPasswordError, setNewPasswordError] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>('');
  const [openFlash, setOpenFlash] = useState(false);

  const [loading, setLoading] = useState(false);

  const apiChangePassword = api.users.changePasswordInProfile.useMutation();

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const doSave = () => {
    if (!user) return;
    const isCurrentPasswordValid = comparePasswords(password, user.password ?? '', user.salt ?? '');
    if (!password) {
      setPasswordError(t('errors.password.required'));
      return;
    }

    if (!isCurrentPasswordValid) {
      setPasswordError(t('errors.password.incorrect'));
      return;
    }

    if (newPassword.length < 7) {
      setNewPasswordError(t('errors.password.invalid'));
      return;
    }
    if (passwordValidationChars && !new RegExp(`[${passwordValidationChars}]`).test(password)) {
      setNewPasswordError(t('errors.password.invalidChars', { chars: passwordValidationChars }));
      return;
    }
    if (!confirmPassword) {
      setConfirmPasswordError(t('errors.passwordConfirm.required'));
      return;
    }
    if (confirmPassword !== newPassword) {
      setConfirmPasswordError(t('errors.passwordConfirm.mismatch'));
      return;
    }
    setLoading(true);
    apiChangePassword
      .mutateAsync({
        currentPassword: password,
        newPassword,
        userId: user.id
      })
      .then(() => succesChangePassword())
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  };

  const succesChangePassword = () => {
    setOpenFlash(true);
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  if (!user) {
    return null;
  }

  return (
    <>
      {loading && <Loader />}
      {!loading && (
        <>
          {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open severity="success" message={t('successChangePass')} />}
          <div className="flex flex-col gap-5">
            <TextField
              helperText={passwordError}
              error={!!passwordError}
              label={t('password')}
              value={password}
              type="password"
              onChange={(ev) => {
                setPassword(ev.target.value);
                setPasswordError('');
              }}
            />
            <TextField
              label={t('newPassword')}
              error={!!newPasswordError}
              helperText={newPasswordError}
              value={newPassword}
              type="password"
              onChange={(ev) => {
                setNewPassword(ev.target.value);
                setNewPasswordError('');
              }}
            />
            <TextField
              label={t('confirmPassword')}
              error={!!confirmPasswordError}
              helperText={confirmPasswordError}
              value={confirmPassword}
              type="password"
              onChange={(ev) => {
                setConfirmPasswordError('');
                setConfirmPassword(ev.target.value);
              }}
            />
            <div className="flex w-full justify-end">
              <Button label={t('save')} onClick={doSave} />
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default ChangePassword;
