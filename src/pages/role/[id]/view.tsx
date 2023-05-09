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
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';

const ViewRole = ({}) => {
  const t = useTranslations('ViewRole');
  const router = useRouter();

  const idRole = router.query.id as string;

  const { data: roleData, isLoading } = api.role.get.useQuery({ id: idRole });

  const onClickLink = (id: string) => {
    void router.push(`/role/${id}/update`)
  }

  if (isLoading) {
    return <Loader />;
  }
  if (!roleData) {
    return null;
  }

  return (
    <>
      <div className="justify-first flex w-8/12">
        <Breadcrumbsrole />
      </div>
      <div className="flex h-full w-4/6 max-w-6xl gap-2 flex-col rounded-xl bg-white p-10 drop-shadow-lg">
        <div className="flex justify-between">
          <h1 className="text-teal-600">{roleData.name}</h1>
          <ButtonCircle onlyOnceClick={false} icon={faPencil} active={false} onClick={() => onClickLink(roleData.id)} />
        </div>
        <div className="mb-6">
          <h2 className="text-orange-500">{t('permission')}</h2>
          <ul>
            {roleData.permissions.map((permission) => {
              return <li key={permission.identifier}>{permission.name}</li>;
            })}
          </ul>
        </div>
        <div>
          <h2 className="text-orange-500">{t('user')}</h2>
          <ul>
            {roleData.users.map((user) => {
              return <li key={user.email}>{user.email}</li>;
            })}
          </ul>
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
