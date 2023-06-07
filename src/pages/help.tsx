import Layout from '@/layout';
import { type ReactElement } from 'react';

const Help = () => {
  return <>help</>;
};

Help.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export default Help;
