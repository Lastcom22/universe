import { api } from '@/utils/api';
import Breadcrumbsrole from '@/components/ui-component/Breadcrumbs';
import { useRouter } from 'next/router';
import Loader from '@/components/ui-component/Loader';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import withPermission, { WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '../ui-component/NotAuthorized';

const DetailRole = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('ViewRole');
  const router = useRouter();

  const idRole = router.query.id as string;

  const { data: roleData, isLoading } = api.role.get.useQuery({ id: idRole });

  const onClickLink = (id: string) => {
    void router.push(`/role/${id}/update`);
  };

  if (isLoading) {
    return <Loader />;
  }
  if (!roleData) {
    return null;
  }

  const isAllowed = checkPermission('view_role');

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
      )}
    </>
  );
};

export default withPermission(DetailRole);
