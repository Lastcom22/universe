import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import { CircularProgress } from '@mui/material';
import { useState } from 'react';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

function DetailPermission({ checkPermission }: WithPermissionProps) {
  const router = useRouter();
  const t = useTranslations('ViewPermission');

  const idPermission = router.query.id as string;
  const { data: permission, isLoading } = api.permission.get.useQuery({ id: idPermission });

  const changeView = (id: string) => {
    void router.push(`/admin/config/permissions/${id}/update`);
  };

  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const dialogRef = useRef();

  const deletePermissionMutate = api.permission.delete.useMutation();

  const handleClose = () => {
    setOpen(false);
  };

  const doDelete = () => {
    handleClose();

    setIsDeleting(true);
    deletePermission({ permissionId: idPermission })
      .catch(() => console.error('refetch error'))
      .finally(() => {
        setIsDeleting(false);
      });
  };

  const deletePermission = async ({ permissionId }: { permissionId: string }) => {
    await deletePermissionMutate.mutateAsync({ id: permissionId });
  };

  const isAllowed = checkPermission('view_permission');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          {isLoading && <>...</>}
          {!isLoading && (
            <>
              <ModalConfirmationDelete
                ref={dialogRef}
                open={open}
                closeModal={handleClose}
                onConfirm={doDelete}
                messageDialog={t('permission-delete-message')}
                textButton={t('permission-delete-button')}
              />
              <h1 className="justify-first flex w-8/12">{permission?.name}</h1>
              <div className=" flex w-full flex-row bg-white px-5 pb-10 pt-5 shadow shadow-gray-400 sm:w-4/6">
                <div className="grow">
                  {permission?.roles && permission?.roles.length > 0 && (
                    <div className="mb-3">
                      <p className="mb-1 text-secondary">{t('roles.name')}</p>
                      {permission?.roles.map((x) => {
                        return <p key={x.id}>{x.name}</p>;
                      })}
                    </div>
                  )}
                  <div className="mb-3">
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
                <div className="grow-0">
                  <FontAwesomeIcon
                    icon={faPencil as IconProp}
                    size="xs"
                    className="p-2 text-secondary hover:shadow-lg"
                    onClick={() => changeView(permission?.id ?? '')}
                  />
                </div>
                <div className="flex flex-row justify-end">
                  <p className="hover:cursor-pointer" onClick={() => setOpen(true)}>
                    {isDeleting && (
                      <span className="m-1 justify-end">
                        <CircularProgress size={15} />
                      </span>
                    )}
                    <FontAwesomeIcon icon={faTrash as IconProp} size="xs" className="p-2 text-secondary hover:shadow-lg" />
                  </p>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}

export default withPermission(DetailPermission);
