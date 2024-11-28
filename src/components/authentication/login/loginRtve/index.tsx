import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const LoginRtve = ({ token }: { token?: string }) => {
  const t = useTranslations('Login');
  const [error, setError] = useState('');

  if (token && !error) {
    signIn('tokenRtve', {
      token: token,
      redirect: false
    })
      .then((response) => {
        if (response?.error) {
          setError(t(response.error));
        }
      })
      .catch((err) => console.error(err));
  }
  return (
    <>
      {error && <h3 className="font-semibold">{error}</h3>}
      <h3 className="font-semibold">Para iniciar sesión, accede a través de Intranet</h3>
    </>
  );
};

export default LoginRtve;
