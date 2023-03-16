import { LAYOUT } from "@/constants";
import Layout from "@/layout";
import type { Provider } from "next-auth/providers";
import type { ReactElement } from "react";
import { getProviders } from "next-auth/react";
import LoginComponent from "@/components/authentication/login";


const Login = ({ providers }: { providers: Provider[] }) => {
  return <LoginComponent providers={providers} />;
};

Login.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

export default Login;

export async function getServerSideProps() {
  const providers = await getProviders();

  return {
    props: { providers },
  };
}
