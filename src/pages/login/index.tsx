import { LAYOUT } from "@/constants";
import Layout from "@/layout";
import type { Provider } from "next-auth/providers";
import { getProviders } from "next-auth/react";
import type { ReactElement } from "react";
import LoginComponent from "@/components/authentication/login";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";

const Login = ({ providers }: { providers: Provider[] }) => {
  return <LoginComponent providers={providers} />;
};


Login.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

Login.messages = ['Login', ...Layout.messages];

export default Login;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Login.messages);
  const providers = await getProviders()
  return {
    props: {
      messages,
      providers
    }
  };
}