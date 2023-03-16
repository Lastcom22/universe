import type { NextPage } from "next";
import type { ReactElement, ReactNode } from "react";
import { type AppProps } from "next/app";
import { type Session } from "next-auth";
import { SessionProvider } from "next-auth/react";

import { api } from "@/utils/api";

import "@/styles/globals.css";

export type LayoutProps = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode
}

interface Props {
  Component: LayoutProps
}

function MyApp({ Component, pageProps: { session, ...pageProps } }: AppProps & Props) {
  const getLayout = Component.getLayout ?? ((page: ReactElement) => page);
  return (
    <SessionProvider session={session as Session}>
      {getLayout(<Component {...pageProps} />)}
    </SessionProvider>
  );
}

export default api.withTRPC(MyApp);
