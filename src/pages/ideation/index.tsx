import Layout from '@/layout';
import type { ReactElement } from 'react';
import { type GetStaticPropsContext, type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/server/auth';
import { useRouter } from 'next/router';
import { getLocaleMessages } from '@/utils/messages';

import Idea, { type IdeaProps } from '@/components/ui-component/Idea';

interface Props {
  ideas: IdeaProps[]
}

const Ideation = ({ideas}: Props) => {
  const t = useTranslations('Ideation');
  return <>
    <p>{t('description')}</p>
    <div className='w-full'>
    {ideas.map((idea, i) => {
      return <Idea key={`idea-${i}`} idea={idea}/>
    })}
    </div>
  </>;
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
  const session = await getServerSession(context.req, context.res, authOptions);
  const messages = await getLocaleMessages('en', Ideation.messages);

  const ideas: IdeaProps[] = [
    {
      category: 'Experiencia client',
      description: 'prueba de idea 1',
      title: 'prueba',
      user: session!.user,
      views: 2,
      comments: 1
    }
  ];
  return {
    props: {
      ideas,
      messages
    }
  };
}
