import Layout from '@/layout';
import { type ReactElement } from 'react';
import { LAYOUT } from '@/constants';

const ErrorPage = () => {
  return <>Error</>;
};

export default ErrorPage;

ErrorPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.minimal}>{page}</Layout>;
};

ErrorPage.messages = ['ErrorPage', ...Layout.messages];
