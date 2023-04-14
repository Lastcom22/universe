/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { api } from '@/utils/api';
import type { ReactElement } from 'react';
import Layout from '@/layout';
import Loader from '@/components/ui-component/Loader';
import Button from '@/components/ui-component/Button';
import { type GetStaticPropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { getLocaleMessages } from '@/utils/messages';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import ArticleElementList from '@/components/ui-component/ArticleElementList';
import ArticleContent from '@/components/ui-component/ArticleContent';
import { LAYOUT } from '@/constants';
import ImageTextComp from '@/components/ui-component/ImageTextComp';
import { faFile } from '@fortawesome/free-solid-svg-icons';
import { faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import IconTextCol from '@/components/ui-component/IconTextCol';
import ProgressBarCard from '@/components/ui-component/ProgressBarCard';

const Home = () => {
  const users = api.example.getAll.useQuery();
  const t = useTranslations('Home');
  const { locale } = useRouter();

  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>
      <ArticleWithTitle title={t("horizontalCards.title")}>
        <ArticleElementList>
          <ArticleContent
            image="/assets/images/noun_Unicorn_2061799_(1).png"
            title={t("horizontalCards.first.title")}
            description={t("horizontalCards.first.description")}
          />
          <ArticleContent
            image="/assets/images/noun_report_2430145.png"
            title={t("horizontalCards.second.title")}
            description={t("horizontalCards.second.description")}
          />
        </ArticleElementList>
        <ArticleElementList variant>
          <ArticleContent
            image="/assets/images/noun_entrepreneur_2909308.png"
            title={t("horizontalCards.third.title")}
            description={t("horizontalCards.third.description")}
          />
          <ArticleContent
            image="/assets/images/noun_event_2405395.png"
            title={t("horizontalCards.fourth.title")}
            description={t("horizontalCards.fourth.description")}
          />
        </ArticleElementList>
      </ArticleWithTitle>
      <ArticleWithTitle title={t('featuredReports.title')}>
        <ImageTextComp
          title={t("featuredReports.card.title")}
          description={t("featuredReports.card.description")}
          description2={t("featuredReports.card.description2")}
          image={'/assets/images/jason-corey-AqgmUPBEHKg-unsplash_(1).jpeg'}
          icon={faFile}
        >
          <Button classButton='text-white' primary label={t("featuredReports.card.button")} iconRight={faDownload} />
        </ImageTextComp>
        <div className="mt-10 flex justify-end">
          <Button classButton='text-white' label={t('featuredReports.card.button2')} iconRight={faChevronRight} />
        </div>
      </ArticleWithTitle>
      <ArticleWithTitle title={t('ideationCommunity.title')}>
        <div className='flex flex-row'>
          <IconTextCol 
            image='/assets/images/noun_Idea_2122987.png' 
            title={t('ideationCommunity.card.titleL')} 
            description={t('ideationCommunity.card.descriptionL')}></IconTextCol>
          <IconTextCol 
            image='/assets/images/noun_Plant_1013193.png' 
            title={t('ideationCommunity.card.titleM')} 
            description={t('ideationCommunity.card.descriptionM')}></IconTextCol>
          <IconTextCol 
            image='/assets/images/noun_Prize_801320.png' 
            title={t('ideationCommunity.card.titleR')} 
            description={t('ideationCommunity.card.descriptionR')}></IconTextCol>
        </div>
        <div className="mt-10 flex justify-end">
          <Button classButton='text-white' label={t('ideationCommunity.card.button')} iconRight={faChevronRight} />
        </div>
        <div >
          <ProgressBarCard 
          title={t('challenge.title')}
          cardTitle={t('challenge.box.boxTitle')}
          progressBar={t('challenge.box.barTitle')} 
          image='/assets/images/joshua-sortino-LqKhnDzSF-8-unsplash.jpeg' 
          icon={faLightbulb} 
          ideasNum='0' 
          likeNumb='0' 
          commentNumb='0' 
          viewNum='0' >
            <Button classButton='text-white' label={t('challenge.box.button')} iconRight={faChevronRight} largeBtn/>
          </ProgressBarCard>
        </div>

      </ArticleWithTitle>
      <ArticleWithTitle title={t('featuredIdea')}>
          
      </ArticleWithTitle>
      <h1 className="tracking-tight sm:text-[5rem]">Universe</h1>
      <div>
        {t.rich('description', {
          locale,
          p: (children) => <p>{children}</p>,
          code: (children) => <code>{children}</code>
        })}
      </div>
      <ul>
        {Home.messages.map((componentName) => (
          <li key={componentName} className={'mb-2'}>
            <code>{componentName}</code>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-2">
        <Button classButton='text-white' primary label={'Primario'} />
        <Button classButton='text-white' label={t('secondary')} />
        <div className="text-xl">
          {users.data?.map((item) => {
            return (
              <p key={`user-${item.id}`}>
                {item.name} - {item.email}
              </p>
            );
          })}
        </div>
      </div>
    </>
  );
};

Home.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.widgets}>{page}</Layout>;
};

Home.messages = ['Home', ...Layout.messages];

export default Home;

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, Home.messages);
  return {
    props: {
      messages
    }
  };
}
