import { api } from '@/utils/api';
import { Button } from '@mui/material';
import { useRouter } from 'next/router';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

const ListRole = ({ checkPermission }: WithPermissionProps) => {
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
        <div className="w-full bg-white px-5 py-10 shadow sm:w-4/6">
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            {data?.map((role) => (
              <Button key={role.name} className="border border-solid border-blue-500" onClick={() => goToView(role.id)}>
                {role.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default withPermission(ListRole);
