/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Layout from '@/layout';
import { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { api } from '@/utils/api';
import Breadcrumbsrole from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import { getUserLocaleMessages } from '@/utils/messages';
import Loader from '@/components/ui-component/Loader';
import Link from 'next/link';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { faArrowLeft, faPencil } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';


const ViewRole = ({}) => {
  const t = useTranslations('ViewRole');
  const router = useRouter();

  const idRole = router.query.id as string;

  const { data: roleData, isLoading } = api.role.get.useQuery({ id: idRole });

  if (isLoading) {
    return <Loader />;
  }
  if (!roleData) {
    return null
  }

  return (
    <>
      <div className="flex items-center w-full max-w-6xl flex-col">
        <Breadcrumbsrole />
        <div className='flex flex-col gap-6 mb-5'>
            <Link href={'/role'}>
              <ButtonCircle icon={faArrowLeft} onlyOnceClick={false} />
            </Link>
            <div className='flex flex-row gap-4'>
                <h1 className='text-teal-600'>{roleData.name}</h1>
                <Link href={`/role/${roleData.id}/update`}>
                    <ButtonCircle onlyOnceClick={false} icon={faPencil} active={false}/> 
                </Link>
            </div>
            <div>
            <h2 className='text-orange-500'><u>{t('permission')}</u></h2>
                <ul>
                    {roleData.permissions.map((permission) => {
                        return <li>{permission.name}</li>
                    })}
                </ul>
            </div>
            <div>
                <h2 className='text-orange-500'><u>{t('user')}</u></h2>
                <ul>
                    {roleData.users.map((user) => {
                        return <li>{user.email}</li>
                    })}
                </ul>
            </div>
        </div>
      </div>
    </>
  );
};

ViewRole.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

ViewRole.messages = ['ViewRole', ...Layout.messages];

export default ViewRole;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ViewRole.messages);

  return {
    props: {
      messages
    }
  };
}
