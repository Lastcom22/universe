import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/server/auth';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';

const Intrapreneurship = () => {
    const users = api.example.getAll.useQuery();
    const t = useTranslations('Home');
    const { locale } = useRouter();
  
    if (users.isLoading) {
      return <Loader />;
    }
    return (
      <>
        <ArticleWithTitle title={'¿Qué hacemos?'}></ArticleWithTitle>
      </>
    );
  };

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Intrapreneurship.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Intrapreneurship.messages = ['Intrapreneurship', ...Layout.messages];

export default Intrapreneurship;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {

  const session = await getServerSession(context.req, context.res, authOptions);
  const messages = await getLocaleMessages('en', Intrapreneurship.messages);

  return {
    props: {
      messages
    }
  };
}
