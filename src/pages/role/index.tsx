/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState, useMemo } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import PaginationButton from '@/components/ui-component/PaginationButton';
import { faAngleRight, faAngleLeft, faAnglesRight, faAnglesLeft } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { type Prisma} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import Link from 'next/link';
import Button from '@/components/ui-component/Button';


const Ideas = ({}) => {
  const router = useRouter();
  const { data, isLoading } = api.role.getAll.useQuery();

  return (
    <>
      <h1 className='text-6xl text-teal-600'>Roles</h1>
      <div className="flex justify-center gap-2 pt-10 w-full max-w-6xl">
        {
          
            data?.map((role) => 
                <Link href={`/role/${role?.id ?? ''}/view`}><Button label={role.name}/></Link>
            )
        }
      </div>
    </>
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Ideas.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Ideas.messages = ['Ideas', ...Layout.messages];

export default Ideas;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Ideas.messages);

  return {
    props: {
      messages
    }
  };
}