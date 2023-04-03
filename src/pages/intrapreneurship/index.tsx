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
    const t = useTranslations('Home');
    const { locale } = useRouter();
  
    if (users.isLoading) {
      return <Loader />;
    }
    return (
      <>
      <TitleWithSubtitle Title='Intraemprendimiento' Subtitle='Disponemos de un programa de intraemprendimiento para que puedas conocer y llevar a cabo proyectos con tus compañeros'></TitleWithSubtitle>
        <ArticleWithTitle title={'Proyectos 2019'}>
            <ImageWithCols image='/assets/images/foto_grande_1.jpeg' subtitle='Conoce los proyectos en los que nuestros equipos están trabajando este año'></ImageWithCols>
            <div className='flex flex-row'>
              <ArticleCols link='#' title='Nueva Captacion' description='Adaptación del modelo de captación a recomendaciones' image='/assets/images/foto_peq_1.jpeg' ></ArticleCols>
              <ArticleCols link='#' title='Data +' description='Monetizar los datos digitales de nuestros clientes a través de la identificación de datos que per...' image='/assets/images/foto_peq_2.jpeg'></ArticleCols>
              <ArticleCols link='#' title='Aplicación de financiación' description='A través de esta aplicación aquellos clientes que tengan más de un servicio contratado puede fina...' image='/assets/images/foto_peq_3.jpeg'></ArticleCols>
              <ArticleCols link='#' title='Aplicación de customer experience' description='A través de esta aplicación aquellos clientes que tengan más de un servicio contratado puede fina...' image='/assets/images/foto_peq_4.jpeg'></ArticleCols>
            </div>
        </ArticleWithTitle>
        <ArticleWithTitle  title={'Proyectos 2018'}>
            <ImageWithCols image='/assets/images/foto_grande_2.jpeg' subtitle='Conoce los proyectos en los que nuestros equipos están trabajando este año'></ImageWithCols>
            <div className='flex flex-row'>
              <ArticleCols link='#' title='As a service' description='Las grandes empresas se están APIficando, creando portales para APIs' image='/assets/images/foto_peq_5.jpeg'></ArticleCols>
              <ArticleCols link='#' title='Agente virtual' description='Utilizamos la IA para dar servicio a nuestros clientes' image='/assets/images/foto_peq_6.jpeg'></ArticleCols>
              <ArticleCols link='#' title='Fidelización' description='La fidelización de clientes está en nuestro ADN y ha sido uno de nuestros motores de crecimiento' image='/assets/images/foto_peq_7.jpeg'></ArticleCols>
              <ArticleCols link='#' title='Open Data' description='El mundo empresarial ya habla abiertamente del valor de los datos' image='/assets/images/foto_peq_8.jpeg'></ArticleCols>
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
