/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { getUserLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { type GetServerSidePropsContext } from 'next';
import Link from 'next/link';
import Button from '@/components/ui-component/Button';
import { type ReactElement } from 'react'
import { useRouter } from 'next/router';


const Roles = ({}) => {
  const t = useTranslations('IndexRole')
  const { data } = api.role.getAll.useQuery();
  const router = useRouter();

  const onCliclLink = (id: string) => router.push(`role/${id ?? ''}/view`)

  return (
    <div className="flex flex-col gap-6 pt-10 max-w-6xl bg-white h-full w-4/6 p-10 rounded-xl drop-shadow-lg">
      <h1 className='text-6xl text-center text-teal-600 mb-10'>{t("title")}</h1>
      <div className='flex justify-center gap-4'>
        {
          
            data?.map((role) => 
              <Button key={role.name} classButton="text-white" label={role.name} onClick={() => onCliclLink(role.id)}/>
            )
        }
      </div>
    </div>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Roles.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Roles.messages = ['IndexRole', ...Layout.messages];

export default Roles;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Roles.messages);

  return {
    props: {
      messages
    }
  };
}