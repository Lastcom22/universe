import { type EdgeConfig } from '@/types/edge_config';
import { type Provider } from 'next-auth/providers';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/router';
import { lazy } from 'react';

const LoginComponent = lazy(() => import('@/components/authentication/login'));

const LoginHackiaAndRepsol = ({ providers, setting }: { providers: Provider[]; setting: EdgeConfig['login'] }) => {
  const providersList = Object.values(providers);
  const router = useRouter();
  const skip_sso = router.query.skip_sso === 'true';

  if (skip_sso) {
    return <LoginComponent providers={providers} settings={setting} />;
  }


  const OssoProvider: Provider | undefined = providersList.find((p) => p.id === 'osso');

  signIn(OssoProvider?.id).catch((err) => console.error(err));
  return (
    <>
      <h3 className="font-semibold">Cargando....</h3>
    </>
  );
};

export default LoginHackiaAndRepsol;
