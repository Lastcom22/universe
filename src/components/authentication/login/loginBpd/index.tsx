/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import Button from '@/components/ui-component/Button';
import Link from 'next/link';

const LoginBpd = () => {
  return (
    <div className="w-4/6 bg-white p-12 text-center">
      <h3 className=" text-lg text-secondaryDark">Para poder ingresar a Innova, tienes que iniciar sesión</h3>
      <Link href={'/api/auth/login/saml'}>
        <Button label="Iniciar sesión" classButton="mt-8" />
      </Link>
    </div>
  );
};

export default LoginBpd;
