import { env } from '@/env.mjs';
import clientsData from '../../data/metadata.json';
import Head from 'next/head';

interface ClientData {
  title: string;
  description: string;
  image: string;
  site_name: string;
  url: string;
}

const MetaTags = () => {
  const clientData: ClientData = clientsData.clients[env.NEXT_PUBLIC_CONFIG_CLIENT as 'universe_repsol'] || undefined;

  if (!clientData)
    return (
      <Head>
        <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
      </Head>
    );
  return (
    <Head>
      <meta name="description" content={clientData.description} />
      <meta property="og:title" content={clientData.title} />
      <meta property="og:site_name" content={clientData.site_name} />
      <meta property="og:description" content={clientData.description} />
      <meta property="og:text" content={clientData.description} />
      <meta property="og:image" content={clientData.image} />
      <meta property="og:url" content={clientData.url} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={clientData.title} />
      <meta name="twitter:description" content={clientData.description} />
      <meta name="twitter:image" content={clientData.image} />
      <link rel="icon" href={env.NEXT_PUBLIC_FAVICON} />
    </Head>
  );
};

export default MetaTags;
