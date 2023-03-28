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
import FeaturedIdea from '@/components/ui-component/FeaturedIdea';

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
      <ArticleWithTitle title={'Comunidad de ideación'}>
        <div className='flex flex-row'>
          <IconTextCol image='/assets/images/noun_Idea_2122987.png' title='Comaparte' description='Queremos escuchar tus ideas sobre cómo mejorar nuestros procesos de venta, qué nuevas líneas de negocio podríamos abordar, sobre cómo mejorar la experiencia de nuestros clientes y cómo hacer que tu día a día en la compañía sea cada vez mejor'></IconTextCol>
          <IconTextCol image='/assets/images/noun_Plant_1013193.png' title='Hazlas Realidad' description='Queremos hacer realidad tus ideas. Por eso hemos diseñado un ciclo de vida de las ideas en el que tu idea pasará por diferentes estados, desde que se publique hasta que se lleve a cabo o se archive'></IconTextCol>
          <IconTextCol image='/assets/images/noun_Prize_801320.png' title='Gana Premios' description='Queremos hacerte partícipe de las acciones que se toman en nuestra compañía, por eso al compartir tus ideas con nosotros, además de poder ver tu idea echa realidad, tienes la posibilidad de ganar premios'></IconTextCol>
        </div>
        <div className="mt-10 flex justify-end">
          <Button label={'Participa'} icon={faChevronRight} />
        </div>
        <div >
          <ProgressBarCard title='Tenemos un reto activo en el que puedes compartir tus ideas:' title2='Transformacion digital en el sector 2021'bar='Final' image='/assets/images/joshua-sortino-LqKhnDzSF-8-unsplash.jpeg' icon={faLightbulb} ideasNum='0' likeNumb='0' commentNumb='0' viewNum='0' >
            <Button label={'Ver Concurso'} icon={faChevronRight} largeBtn/>
          </ProgressBarCard>
        </div>

      </ArticleWithTitle>
      <ArticleWithTitle title={'Idea destacada'}>
          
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
