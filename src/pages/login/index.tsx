import { LAYOUT } from "@/constants";
import Layout from "@/layout";
import type { Provider } from "next-auth/providers";
import { getProviders } from "next-auth/react";
import type { ReactElement } from "react";
import LoginComponent from "@/components/authentication/login";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { get } from "@vercel/edge-config";
import { env } from "@/env.mjs";
import {type EdgeConfig } from "@/types/edge_config";

type LoginProps = {
  providers: Provider[];
  setting: EdgeConfig;
};

const Login = ({ providers, setting }: LoginProps) => {
  return <LoginComponent providers={providers} settings={setting.login} />;
};


Login.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

Login.messages = ['Login', ...Layout.messages];

export default Login;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Login.messages);
  const providers = await getProviders()

  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;
  
  return {
    props: {
      messages,
      providers,
      setting
    }
  };
}