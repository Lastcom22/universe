import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import Button from '@/components/ui-component/Button';
import { useRouter } from 'next/router';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

const ListRole = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('IndexRole');
  const { data } = api.role.getAll.useQuery();
  const router = useRouter();

  const goToView = (id: string) => {
    void router.push(`/admin/config/roles/${id ?? ''}/view`);
  };

  const isAllowed = checkPermission('view_role');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="flex h-full w-4/6 max-w-6xl flex-col gap-6 rounded-xl bg-white p-10 pt-10 drop-shadow-lg">
          <h1 className="mb-10 text-center text-6xl text-teal-600">{t('title')}</h1>
          <div className="flex justify-center gap-4">
            {data?.map((role) => (
              <Button key={role.name} classButton="text-white" label={role.name} onClick={() => goToView(role.id)} />
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default withPermission(ListRole);
