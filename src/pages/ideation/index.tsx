import Layout from '@/layout';
import { type ReactElement } from 'react';
import { useTranslations } from 'next-intl';
import { getLocaleMessages, getUserLocaleMessages } from '@/utils/messages';
import { api } from '@/utils/api';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import Loader from '@/components/ui-component/Loader';
import { GetServerSidePropsContext } from 'next';

const Ideation = ({ }) => {
  const t = useTranslations('Ideation');

  const { data, isLoading } = api.ideas.getAll.useQuery({ take: 4 });

  const [ideas] = isLoading ? [[], 0] : data ?? [[], 0];

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className='w-full max-w-6xl'>
        <div className="w-full flex gap-5 mt-4 justify-end">
          <Link href={`/ideas/create`} >
            <Button classButton='text-white' label={t("create_idea")} />
          </Link>
        </div>
        <h1>{t('most_recent')}</h1>
        <div className="w-full flex gap-5 mt-8">
          <SearchList filteredIdeas={ideas} lifeCycleGroupData={lifeCycleGroupData} />
        </div>
        <div className="w-full flex gap-5 mt-4 justify-end">
          <Link href={`/ideas`} >
            <Button classButton='text-white' label={t("view_more_ideas")} />
          </Link>
        </div>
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
  const messages = await getUserLocaleMessages(context, Ideation.messages);

  return {
    props: {
      messages
    }
  };
}