import Layout from '@/layout';
import { type ReactElement } from 'react';
import { LAYOUT } from '@/constants';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import Link from 'next/link';

const ErrorPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <div className="max-w-md p-6 bg-white rounded-lg shadow-md">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl font-bold mb-2">¡Ups! Algo salió mal.</h1>
        <p className="text-gray-600 mb-6">
          Ocurrió un error al procesar tu solicitud. Por favor, intenta nuevamente o contacta al soporte si el problema persiste.
        </p>
        <Link href="/" passHref>
          <button className="bg-secondary hover:bg-secondaryDark text-white font-semibold py-2 px-4 rounded transition-all duration-150">
            Ir al inicio
          </button>
        </Link>
      </div>
    </div>
);

};

ErrorPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.minimal}>{page}</Layout>;
};

ErrorPage.messages = ['ErrorPage', ...Layout.messages];

export default ErrorPage;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ErrorPage.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

  return {
    props: {
      messages,
      setting,
    },
  };
}
