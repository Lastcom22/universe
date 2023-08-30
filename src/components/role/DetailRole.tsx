import { api } from '@/utils/api';
import Breadcrumbsrole from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import Loader from '@/components/ui-component/Loader';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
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
          <div className="justify-first flex w-8/12">
            <Breadcrumbsrole />
          </div>
          <div className="flex h-full w-4/6 max-w-6xl flex-col gap-2 rounded-xl bg-white p-10 drop-shadow-lg">
            <div className="flex justify-between">
              <h1 className="text-teal-600">{roleData.name}</h1>
              {isAllowedToUpdate && <ButtonCircle ideaCardClass="bg-white text-secondary" onlyOnceClick={false} icon={faPencil as IconProp} active={false} onClick={() => goToUpdate(roleData.id)} />}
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
      )}
    </>
  );
};

export default withPermission(DetailRole);
