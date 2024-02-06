/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import SendEmail from '@/components/authentication/sendEmailRegister/sendEmail';

const App = ({ email }: { email: string }) => {
  const decodedEmail = email ? decodeURIComponent(email) : '';
  return <SendEmail email={decodedEmail} />;
};

App.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

App.messages = ['ConfirmEmail', ...Layout.messages];

export default App;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, App.messages);

  const { email } = context.query;

  return {
    props: {
      messages,
      email
    }
  };
}
