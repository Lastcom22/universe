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
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';

const Home = () => {
  const users = api.example.getAll.useQuery();
  const t = useTranslations('Home');
  const { locale } = useRouter();

  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>
      <ArticleWithTitle title={'¿Qué hacemos?'}>
        <ArticleElementList>
          <ArticleContent
            image="/assets/images/noun_Unicorn_2061799_(1).png"
            title="Startups"
            description="Disponemos de un listado de startups con las que podemos colaborar para revolucionar nuestro sector"
          />
          <ArticleContent
            image="/assets/images/noun_report_2430145.png"
            title="Informes de tendencias"
            description="Consulta los informes e inspírate con las últimas tendencias de innovación"
          />
        </ArticleElementList>
        <ArticleElementList variant>
          <ArticleContent
            image="/assets/images/noun_entrepreneur_2909308.png"
            title="Intraemprendimiento"
            description="Disponemos de un programa de intraemprendimiento para que puedas llevar a cabo proyectos con tus compañeros"
          />
          <ArticleContent
            image="/assets/images/noun_event_2405395.png"
            title="Eventos"
            description="Consulta, fórmate y participa en los eventos más relevantes de nuestro sector"
          />
        </ArticleElementList>
      </ArticleWithTitle>
      <ArticleWithTitle title={'Informes destacados'}>
        <ImageTextComp
          title={'Tendencias insurtech by Finnovating'}
          description={'Conoce como están evolucionando el sector insurtech en España.'}
          description2={
            'Un análisis sobre los sectores x-tech en España, así como la evolución y el estado actual del sector insurtech en España, y las principales tendencias y casos de éxito del sector y de la competencia.'
          }
          image={'/assets/images/jason-corey-AqgmUPBEHKg-unsplash_(1).jpeg'}
          icon={faFile}
        >
          <Button primary label={'Descargar informe'} icon={faDownload} />
        </ImageTextComp>
        <div className="mt-10 flex justify-end">
          <Button label={'Ver todos los informes'} icon={faChevronRight} />
        </div>
      </ArticleWithTitle>
      <ArticleWithTitle title={'Comunidad de ideación'}></ArticleWithTitle>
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
        <Button primary label={'Primario'} />
        <Button label={t('secondary')} />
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
