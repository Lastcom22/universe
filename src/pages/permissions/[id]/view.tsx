import UpdatePermission from '@/components/permissions/UpdatePermission';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Avatar from '@mui/material/Avatar';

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
          <div className=" flex w-4/6  justify-between bg-white px-5 pt-5 pb-10 shadow shadow-gray-400">
            {permission?.roles && permission?.roles.length > 0 && (
              <div>
                <h4 className="mb-1">{t('roles.name')}</h4>
                {permission?.roles.map((x) => {
                  return <p>{x.name}</p>;
                })}
              </div>
            )}
            <div>
              <h4 className="mb-1">{t('roles.identification')}</h4>
              <p>{permission?.identification}</p>
            </div>
            {permission?.users && permission?.users.length > 0 && (
              <div>
                <h4 className="mb-1">{t('users')}</h4>
                <div className="align-center flex flex-row">
                  <Avatar sx={{ width: 56, height: 56 }} />
                  <Avatar> A</Avatar>
                  {permission?.users.map((x) => {
                    return <p>{x.name}</p>;
                  })}
                </div>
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
