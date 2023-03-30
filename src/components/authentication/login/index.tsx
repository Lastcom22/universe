/* eslint-disable @typescript-eslint/no-misused-promises */
import type { Provider } from 'next-auth/providers';
import { signIn } from 'next-auth/react';
import { Box, Button, Grid } from '@mui/material';
import React from 'react';
import Image from 'next/image';
import EmailLogin from './EmailLogin';
import { getLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';

const Google = '/assets/images/icons/social-google.svg';
const Azure = '/assets/images/icons/social-azure.svg';


const GoogleButton = ({ provider }: { provider: Provider }) => {
  const t = useTranslations('Login');
  return (
    <Grid item xs={12}>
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
  if (!providers) return null;
  const providersList = Object.values(providers);

  if (!providersList.length) return null;

  const googleProvider: Provider | undefined = providersList.find((provider) => provider.id === 'google');
  const azureProvider: Provider | undefined = providersList.find((provider) => provider.id === 'azure-ad');

  if (!googleProvider || !azureProvider) return null;

  const t = useTranslations('Login');

  return (
    <>
      <div className='w-[25%] bg-white px-10 py-10 flex justify-center flex-col gap-10'>
        <h1 className={`w-full border-b mb-5 pb-5`}>{t('title')}</h1>
        {getProviderButton(googleProvider)}
        {getProviderButton(azureProvider)}
      </div>
    </>
  );
};


export default Login;