import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import Loader from '@/components/ui-component/Loader';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { faArrowLeft, faPencil } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

const DetailRole = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('ViewRole');
  const router = useRouter();

  const idRole = router.query.id as string;

  const { data: roleData, isLoading } = api.role.get.useQuery({ id: idRole });

  const goToUpdate = (id: string) => {
    void router.push(`/admin/config/roles/${id}/update`);
  };

  const isAllowed = checkPermission('view_role');
  const isAllowedToUpdate = checkPermission('update_role');

  const goToIndex = () => {
    void router.push(`/admin/config/roles`);
  };

  if (isLoading) {
    return <Loader />;
  }
  if (!roleData) {
    return null;
  }

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          <div className="w-full bg-white px-5 py-5 pb-10 shadow shadow-gray-400 sm:w-4/6">
            <ButtonCircle
              ideaCardClass="bg-white border border-solid border-blue-500 text-blue-500 mb-10"
              active={false}
              icon={faArrowLeft as IconProp}
              onlyOnceClick={false}
              onClick={() => goToIndex()}
            />
            <div className="flex justify-between">
              <h1>{roleData.name}</h1>
              {isAllowedToUpdate && (
                <ButtonCircle
                  ideaCardClass="bg-white border border-solid border-blue-500 text-blue-500"
                  onlyOnceClick={false}
                  icon={faPencil as IconProp}
                  active={false}
                  onClick={() => goToUpdate(roleData.id)}
                />
              )}
            </div>
            <div className="mb-6">
              <h3 className="my-3 w-1/5 border-b uppercase">{t('permission')}</h3>
              <ul>
                {roleData.permissions.map((permission) => {
                  return <li key={permission.identifier}>{permission.name}</li>;
                })}
              </ul>
            </div>
            <div>
              <h3 className="mb-3 w-1/5 border-b uppercase">{t('user')}</h3>
              <ul>
                {roleData.users.map((user) => {
                  return <li key={user.email}>{user.email}</li>;
                })}
              </ul>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default withPermission(DetailRole);
