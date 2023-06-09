import Layout from '@/layout';
import { type ReactElement } from 'react';

const ErrorPage = () => {
  return <>Error</>;
};

export default ErrorPage;

ErrorPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={'minimal'}>{page}</Layout>;
};

ErrorPage.messages = ['ErrorPage', ...Layout.messages];
