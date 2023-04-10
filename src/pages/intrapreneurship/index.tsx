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
import ImageWithCols from '@/components/ui-component/ImageWithCols';
import TitleWithSubtitle from '@/components/ui-component/TitleWithSubtitle';
import ArticleCols from '@/components/ui-component/ArticleCols';

const Intrapreneurship = () => {
  const users = api.example.getAll.useQuery();
  const t = useTranslations('Intrapreneurship');
  const { locale } = useRouter();

  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>
      <TitleWithSubtitle Title={t('title')} Subtitle={t('subtitle')}></TitleWithSubtitle>
      <ArticleWithTitle title={t('section.first.title')}>
        <ImageWithCols image="/assets/images/foto_grande_1.jpeg" subtitle={t('section.first.subtitle')}></ImageWithCols>
        <div className="flex flex-row">
          <ArticleCols
            link="#"
            title={t('section.first.card.first.title')}
            description={t('section.first.card.first.description')}
            image="/assets/images/foto_peq_1.jpeg"
          ></ArticleCols>
          <ArticleCols
            link="#"
            title={t('section.first.card.second.title')}
            description={t('section.first.card.second.description')}
            image="/assets/images/foto_peq_2.jpeg"
          ></ArticleCols>
          <ArticleCols
            link="#"
            title={t('section.first.card.third.title')}
            description={t('section.first.card.third.description')}
            image="/assets/images/foto_peq_3.jpeg"
          ></ArticleCols>
          <ArticleCols
            link="#"
            title={t("section.first.card.fourth.title")}
            description={t('section.first.card.fourth.description')}
            image="/assets/images/foto_peq_4.jpeg"
          ></ArticleCols>
        </div>
      </ArticleWithTitle>
      <ArticleWithTitle title={t('section.second.title')}>
        <ImageWithCols image="/assets/images/foto_grande_2.jpeg" subtitle={t('section.second.subtitle')}></ImageWithCols>
        <div className="flex flex-row">
          <ArticleCols
            link="#"
            title={t('section.second.card.first.title')}
            description={t('section.second.card.first.description')}
            image="/assets/images/foto_peq_5.jpeg"
          ></ArticleCols>
          <ArticleCols
            link="#"
            title={t('section.second.card.second.title')}
            description={t('section.second.card.second.description')}
            image="/assets/images/foto_peq_6.jpeg"
          ></ArticleCols>
          <ArticleCols
            link="#"
            title={t('section.second.card.third.title')}
            description={t('section.second.card.third.description')}
            image="/assets/images/foto_peq_7.jpeg"
          ></ArticleCols>
          <ArticleCols
            link="#"
            title={t('section.second.card.fourth.title')}
            description={t('section.second.card.fourth.description')}
            image="/assets/images/foto_peq_8.jpeg"
          ></ArticleCols>
        </div>
      </ArticleWithTitle>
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
