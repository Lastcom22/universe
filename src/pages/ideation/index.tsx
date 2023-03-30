import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/server/auth';
import { getLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import IdeaComponent from '@/components/ui-component/Idea';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';

import Loader from '@/components/ui-component/Loader';

const Ideation = ({}) => {
  const t = useTranslations('Ideation');

  const { data, isLoading } = api.ideas.getAll.useQuery();
  const {data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading} = api.lifeCycleGroup.getAll.useQuery();

  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }

  return (
    <>
      <p>{t('description')}</p>
      <div className="w-full flex gap-5"> 
        {data?.map((idea, i) => {
          return <IdeaComponent key={`idea-${i}`} idea={idea} lifeCycleGroup={lifeCycleGroupData!} />;
        })}
        <Link href={`/ideas`}>
          <Button label="ver mas ideas"/>
        </Link>
      </div>
    </>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Ideation.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Ideation.messages = ['Ideation', ...Layout.messages];

export default Ideation;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getLocaleMessages('en', Ideation.messages);

  return {
    props: {
      messages
    }
  };
}
