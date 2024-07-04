/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Button from '@/components/ui-component/Button';
import { Tooltip } from '@mui/material';
import HelpRoundedIcon from '@mui/icons-material/HelpRounded';
import { useEffect, useRef, useState } from 'react';
import CredentialsLogin from '../CredentialsLogin';
import { type Provider } from 'next-auth/providers';
import { signIn } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';
import Link from 'next/link';
import { GoogleButton } from '..';

const LoginSantalucia = ({ providers, settings }: { providers: Provider[]; settings: EdgeConfig['login'] }) => {
  const [loginCredentials, setLoginCredentials] = useState(false);

  const providersList = Object.values(providers);

  const [isVisible, setIsVisible] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const credentialsProvider: Provider | undefined = providersList.find((provider) => provider.id === 'credentials');

  const SamlProvider: Provider | undefined = providersList.find((p) => p.id === 'boxyhq-saml');
  const GoogleProvider: Provider | undefined = providersList.find((p) => p.id === 'google');

  useEffect(() => {
    if (loginCredentials && credentialsProvider && settings) {
      setIsVisible(true);
      scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      setIsVisible(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [loginCredentials, credentialsProvider, settings]);

  
  if(!GoogleProvider) return <>..</>;

  return (
    <div className="sm:w-1/4">
      <div className="mb-20">
        <h3 className="ont-medium my-6 font-serif text-3xl no-underline">Accede sin contraseña</h3>
        <Button label="Acceso a túiddeas" classButton="w-full" onClick={()=> signIn(SamlProvider?.id)}/>
      </div>
      <div className="mb-6">
        <div className="flex">
          <h3 className="my-6 font-serif text-3xl font-medium no-underline">Iniciar sesión</h3>
          <Tooltip
            title={'Personal del Colectivo de Negocio de Vida y Pensiones, Santalucia Servicios Compartidos, Unicorp Vida, Pelayo Vida'}
            placement="top-end"
            arrow
          >
            <HelpRoundedIcon className="my-auto mb-11 text-lg text-gray-500" />
          </Tooltip>
        </div>
        <Button
          primary
          label="Acceso a túiideas para el Negocio de Vida y Pensiones"
          onClick={() => setLoginCredentials((prev) => !prev)}
          classButton="w-full"
        />
      </div>
      <div ref={scrollRef}>
        {isVisible && (
          <div>
            <CredentialsLogin provider={credentialsProvider!} settings={settings} />
            <GoogleButton key={GoogleProvider.id} provider={GoogleProvider} />
          </div>
        )}
      </div>
      <p className="mt-9">
        Si no puedes acceder contacta a:
        <Link href={'mailto:tuiddeas@tuiddeas.es'} className="text-blue-500">
          tuiddeas@tuiddeas.es
        </Link>
      </p>
    </div>
  );
};

export default LoginSantalucia;
