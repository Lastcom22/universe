import UpdatePermission from '@/components/permissions/UpdatePermission';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';

function ViewPermission() {
  const router = useRouter();
  const t = useTranslations('ViewPermission');

  const idPermission = router.query.id as string;
  const { data: permission, isLoading } = api.permission.get.useQuery({ id: idPermission });

  return (
    <>
      {isLoading && <>...</>}
      {!isLoading && (
        <>
          <h1 className="justify-first flex w-8/12">{permission?.name}</h1>
          <div className=' bg-white w-4/6  px-5 pt-5 pb-10 shadow shadow-gray-400'>
            <div className="flex flex-row">
              <p>{permission?.identification}</p>
            </div>
            {permission?.roles && permission?.roles.length > 0 && (
              <div className="justify-first flex flex-row">
                <h4>
                  <b>{t('roles')}</b>
                </h4>
                {permission?.roles.map((x) => {
                  return <p>{x.name}</p>;
                })}
              </div>
            )}
            {permission?.users && permission?.users.length > 0 && (
              <div className="justify-first flex flex-row">
                <h4>
                  <b>{t('users')}</b>
                </h4>
                {permission?.users.map((x) => {
                  return <p>{x.email}</p>;
                })}
              </div>
            )}
            </div>
        </>
      )}
    </>
  );
}

ViewPermission.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

ViewPermission.messages = ['ViewPermission', ...Layout.messages];

export default ViewPermission;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ViewPermission.messages);

  return {
    props: {
      messages
    }
  };
}
