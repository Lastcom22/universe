/* eslint-disable @typescript-eslint/no-misused-promises */
import type { Provider } from 'next-auth/providers';
import { signIn } from 'next-auth/react';
import { Box, Button, Grid } from '@mui/material';
import React from 'react';
import { Divider } from '@mui/material';
import Image from 'next/image';
import EmailLogin from '@/components/authentication/login/EmailLogin';
import { useTranslations } from 'next-intl';

const Google = '/assets/images/icons/social-google.svg';
const Azure = '/assets/images/icons/social-azure.svg';

const GoogleButton = ({ provider }: { provider: Provider }) => {
  const t = useTranslations('Login');
  return (
    <Grid item xs={12} className='my-3' >
      <Button  disableElevation fullWidth onClick={() => signIn(provider.id)} size="large" variant="outlined">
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

function getProviderButton(provider: Provider) {
  switch (provider.id) {
    case 'google': {
      return <GoogleButton key={provider.id} provider={provider} />;
    }
    case 'azure-ad': {
      return <AzureButton key={provider.id} provider={provider} />;
    }
    case 'email': {
      return <EmailLogin provider={provider} />;
    }
    default:
      return <></>;
  }
}

const Login: React.FC<{ providers: Provider[] }> = ({ providers }) => {
  const t = useTranslations('Login');

  if (!providers) return null;
  const providersList = Object.values(providers);

  if (!providersList.length) return null;

  const googleProvider: Provider | undefined = providersList.find((provider) => provider.id === 'google');
  const azureProvider: Provider | undefined = providersList.find((provider) => provider.id === 'azure-ad');
  const emailProvider: Provider | undefined = providersList.find((provider) => provider.id === 'email');
  console.log(providersList)

  if (!googleProvider || !azureProvider || !emailProvider) return null;

  return (
    <>

      <div className="flex items-center justify-center h-screen lg:w-1/3 w-80">
                <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">{t('title')}</h2>
                    <Divider className='mb-5'/>
                    {getProviderButton(emailProvider)}
                    <div className="mt-4">
                        <p className="text-gray-600 text-sm">O inicia sesión con:</p>
                        {getProviderButton(googleProvider)}
                        </div>
                    </div>
                </div>
    </>
  );
};

export default Login;
