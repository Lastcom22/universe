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
import InvoiceContainer from '@/components/ui-component/InvoiceContainer';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import IconTextCol from '@/components/ui-component/IconTextCol';
import Image from 'next/image';
import ParagraphImg from '@/components/ui-component/ParagraphImg';

const Intrapreneurship = () => {
  const users = api.example.getAll.useQuery();
  const t = useTranslations('Home');
  const { locale } = useRouter();

  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>
      <InvoiceContainer image="/assets/images/goals.png">
        <ArticleWithTitle title={'Estrategia'} />
        <p>
          Te presentamos #Innova, la nueva estrategia de innovación con la que queremos transformarnos contigo; incrementado nuestra
          capacidad como compañía para innovar y dar valor a nuestros clientes mediante el desarrollo de nuevos productos, servicios y
          formas de trabajar.
        </p>
        <div className={`flex w-full flex-col items-center pt-10 text-center`}>
          <Image src="/assets/images/noun_Idea_2122987.png" alt="Content Image" width={70} height={70} className="pb-3" />
          <h1 className="mb-5">Tú eres el motor del cambio.</h1>
          <h2 className="py-5 px-10 font-medium text-[#999999]">
            El espacio en el que puedes compartir tus propuestas de mejora y colaborar construyendo el futuro de tu compañía, tu propio
            futuro.
          </h2>
          <h3>
            <b>Innova</b> es más que una plataforma colaborativa…
          </h3>
        </div>
        <div className="flex flex-row py-10">
          <IconTextCol
            image="/assets/images/noun_Idea_2122987.png"
            title="... es conexión"
            description="que permite detectar necesidades de los clientes, plantear retos estratégicos y encontrar soluciones de manera colaborativa."
          ></IconTextCol>
          <IconTextCol
            image="/assets/images/noun_Plant_1013193.png"
            title="... es Inteligencia Colectiva"
            description="en la transformación y reinvención de procesos, productos y servicios, además de fomentar la cultura de innovación entre los empleados."
          ></IconTextCol>
          <IconTextCol
            image="/assets/images/noun_Prize_801320.png"
            title="... es Innovación"
            description="Queremos hacerte partícipe de las acciones que se toman en nuestra compañía, por eso al compartir tus ideas con nosotros, además de poder ver tu idea echa realidad, tienes la posibilidad de ganar premios"
          ></IconTextCol>
        </div>
        <ParagraphImg text="#Innova profundiza en un modelo ágil de búsqueda y desarrollo de ideas que comienza en la propia compañía, de la mano de un plan estratégico, de la detección de las posibles barreras y debilidades que podrían ralentizar nuestra transformación, y de la escucha de tus ideas: sin ti y sin todo nuestro talento interno no podríamos emprender este viaje hacia la innovación, ni podremos hacerlo con rapidez."></ParagraphImg>
        <ParagraphImg text='Con el objetivo de sumar, también incorporamos a esta primera fase a todo nuestro ecosistema de colaboradores, de cara a contar con distintos expertises y entregar en el mercado las mejores soluciones en el menor tiempo posible.' imageUp='/assets/images/jason-corey-AqgmUPBEHKg-unsplash_(1).jpeg'></ParagraphImg>
        <ParagraphImg text='Nuestra estrategia de innovación busca transformar, ir más allá de la búsqueda de soluciones y enfocarse en la obtención de resultados, para promover cambios reales sobre nuestros clientes y sobre la propia compañía.'/>
        <ParagraphImg text='Con toda esta estrategia, buscamos inocular una cultura y ADN de innovación a toda la compañía, que se nutra tanto del ecosistema emprendedor como de las ideas que podamos hallar a nivel interno.'/>
      </InvoiceContainer>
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
