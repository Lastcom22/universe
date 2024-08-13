/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import Button from '@/components/ui-component/Button';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';

const LoginBpd = ({ token }: { token?: string }) => {
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    try {
      const response = await signIn('tokenBpd', {
        token: decodeURIComponent(token ?? ''),
        redirect: false
      });

      if (!response?.ok) {
        throw new Error(response?.error || 'Unknown error');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message as string);
    }
  };

  if (token && !error) {
    handleSignIn();
  }

  return (
    <>
      <div className="w-4/6 bg-white p-12 text-center">
        <h3 className=" text-lg text-secondaryDark">Para poder ingresar a Innova, tienes que iniciar sesión</h3>
        <Link href={'http://co02intranet/Ideas4all'}>
          <Button label="Iniciar sesión" classButton="mt-8" />
        </Link>
      </div>

      {error && <p className="text-red-500">{error}</p>}
    </>
  );
};

export default LoginBpd;
