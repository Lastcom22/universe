/* eslint-disable @typescript-eslint/no-misused-promises */
import type { Provider } from "next-auth/providers";
import { signIn } from 'next-auth/react';
import {
	Box,
	Button,
	Grid,
  } from '@mui/material';
import React from "react";
import Image from "next/image";
import EmailLogin from './EmailLogin'

const Google = '/assets/images/icons/social-google.svg';

const GoogleButon = ({provider}: {provider: Provider}) => {
	return (
		<Grid item xs={12}>
				<Button
				disableElevation
				fullWidth
				onClick={() => signIn(provider.id)}
				size="large"
				variant="outlined"
				>
				<Box sx={{ display: 'flex', mr: { xs: 1, sm: 2 }, width: 20, height: 20, marginRight: 16 }}>
					<Image src={Google} alt="Berry Dashboard" layout="intrinsic" width={16} height={16} />
				</Box>
				Sign in with Google
				</Button>
			</Grid>
	)
}


function getProviderButton(provider: Provider) {
	switch (provider.id) {
	  case 'google': {
		return <GoogleButon key={provider.id} provider={provider} />;
	  }
	  case 'azure-ad': {
		return <Button onClick={() => signIn(provider.id)}>Sign in with Azure</Button>
	  }
	  case 'email': {
		return <EmailLogin provider={provider}/>		
	  }
	  default:
		return <></>;
	}
}

const Login: React.FC<{providers: Provider[]}> = ({providers}) => {

	if (!providers) return null;
	const providersList = Object.values(providers);

	if (!providersList.length) return null;
	
	const googleProvider: Provider|undefined = providersList.find((provider) => provider.id === 'google');
	const azureProvider: Provider|undefined = providersList.find((provider) => provider.id === 'azure-ad');
	const emailProvider: Provider|undefined = providersList.find((provider) => provider.id === 'email');
	
	if (!googleProvider || !azureProvider || !emailProvider) return null
	return <>
	{getProviderButton(googleProvider)}
	{getProviderButton(azureProvider)}
	{getProviderButton(emailProvider)}
	</>
}

export default Login