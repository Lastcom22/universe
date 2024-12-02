/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-misused-promises */
import type { Provider } from 'next-auth/providers';
import { signIn } from 'next-auth/react';
import { Box, Button, Grid } from '@mui/material';
import React from 'react';
import { Divider } from '@mui/material';
import Image from 'next/image';
import CredentialsLogin from '@/components/authentication/login/CredentialsLogin';
import { useTranslations } from 'next-intl';
import type { EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';

const Google = '/assets/images/icons/social-google.svg';
const Azure = '/assets/images/icons/social-azure.svg';

export const GoogleButton = ({ provider }: { provider: Provider }) => {
  const t = useTranslations('Login');
  return (
    <Grid item xs={12} className="my-3">
      <Button disableElevation fullWidth onClick={() => signIn(provider.id)} size="large" variant="outlined">
        <Box sx={{ display: 'flex', mr: { xs: 1, sm: 2 }, width: 20, height: 20, marginRight: 16 }}>
          <Image src={Google} alt="Berry Dashboard" layout="intrinsic" width={16} height={16} />
        </Box>
        {t('google')}
      </Button>
    </Grid>
  );
};

const AzureButton = ({ provider }: { provider: Provider }) => {
  const t = useTranslations('Login');
  return (
    <Grid item xs={12}>
      <Button disableElevation fullWidth onClick={() => signIn(provider.id)} size="large" variant="outlined">
        <Box sx={{ display: 'flex', mr: { xs: 1, sm: 2 }, width: 20, height: 20, marginRight: 16 }}>
          <Image src={Azure} alt="Berry Dashboard" layout="intrinsic" width={16} height={16} />
        </Box>
        {t('azure')}
      </Button>
    </Grid>
  );
};

function getProviderButton(provider: Provider, settings?: EdgeConfig['login']) {
  switch (provider.id) {
    case 'google': {
      return <GoogleButton key={provider.id} provider={provider} />;
    }
    case 'azure-ad': {
      return <AzureButton key={provider.id} provider={provider} />;
    }
    case 'credentials': {
      return <CredentialsLogin provider={provider} settings={settings!} />;
    }
    default:
      return <>...</>;
  }
}

const Login: React.FC<{ providers: Provider[]; settings: EdgeConfig['login'] }> = ({ providers, settings }) => {
  const t = useTranslations('Login');

  const withoutSSO = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_hotusa';

  if (!providers) return null;
  const providersList = Object.values(providers);

  if (!providersList.length) return null;

  const googleProvider: Provider | undefined = providersList.find((provider) => provider.id === 'google');
  const azureProvider: Provider | undefined = providersList.find((provider) => provider.id === 'azure-ad');
  const credentialsProvider: Provider | undefined = providersList.find((provider) => provider.id === 'credentials');

  if (!googleProvider || !azureProvider || !credentialsProvider) return null;

  return (
    <div className="mt-9 flex items-center justify-center sm:w-1/3">
      <div className="w-full rounded-lg bg-white p-8 shadow-md">
        <h2 className="mb-4 text-2xl font-semibold text-gray-800">{t('title')}</h2>
        <Divider className="mb-5" />
        {getProviderButton(credentialsProvider, settings)}
        {!withoutSSO && (
          <div className="mt-4">
            <p className="text-sm text-gray-600">{t('InitSSO')}</p>
            {getProviderButton(googleProvider)}
            {getProviderButton(azureProvider)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
