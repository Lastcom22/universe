import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

function ViewPermission() {
  const router = useRouter();
  const t = useTranslations('ViewPermission');

  const idPermission = router.query.id as string;
  const { data: permission, isLoading } = api.permission.get.useQuery({ id: idPermission });

  const changeView = (id: string) => {
    void router.push(`/permissions/${id}/update`);
  };

  return (
    <>
      {isLoading && <>...</>}
      {!isLoading && (
        <>
          <h1 className="justify-first flex w-8/12">{permission?.name}</h1>
          <div className=" flex flex-row w-4/6 bg-white px-5 pt-5 pb-10 shadow shadow-gray-400">
            <div className='grow'>
            {permission?.roles && permission?.roles.length > 0 && (
              <div className='mb-3'>
                 <p className="mb-1 text-secondary">{t('roles.name')}</p>
                {permission?.roles.map((x) => {
                  return <p key={x.id}>{x.name}</p>;
                })}
              </div>
            )}
            <div className='mb-3'>
            <p className="mb-1 text-secondary">{t('roles.identification')}</p>
              <p>{permission?.identifier}</p>
            </div>
            {permission?.users && permission?.users.length > 0 && (
              <div>
                <p className="mb-1 text-secondary">{t('users')}</p>
                <div className="align-center flex flex-row">
                  {permission?.users.map((x) => {
                    return <p key={x.id}>{x.name || ''}</p>;
                  })}
                </div>
              </div>
            )}
            </div>
            <div className='grow-0'>
              <FontAwesomeIcon icon={faPencil} size="xs" className='text-secondary shadow rounded-full p-2 hover:shadow-lg' onClick={() => changeView(permission?.id ?? "")} />
            </div>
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
