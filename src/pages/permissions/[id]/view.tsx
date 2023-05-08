import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Layout from '@/layout';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import { CircularProgress } from '@mui/material';
import * as React from 'react';

function ViewPermission() {
  const router = useRouter();
  const t = useTranslations('ViewPermission');

  const idPermission = router.query.id as string;
  const { data: permission, isLoading } = api.permission.get.useQuery({ id: idPermission });

  const changeView = (id: string) => {
    void router.push(`/permissions/${id}/update`);
  };

  const [open, setOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false)

  const dialogRef = useRef();

  const deletePermissionMutate = api.permission.delete.useMutation();

  const handleClose = () => {
    setOpen(false);
  };

  const doDelete = () => {
    handleClose();

    setIsDeleting(true)
    deletePermission({permissionId: idPermission})
        .catch(() => console.error("refetch error"))
        .finally(() => {
          setIsDeleting(false)
        })
  };

  const deletePermission = async ({permissionId}: { permissionId: string}) => {
    await deletePermissionMutate.mutateAsync({id: permissionId })
  }

  return (
    <>
      {isLoading && <>...</>}
      {!isLoading && (
        <>
          <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={doDelete}
            messageDialog={t("permission-delete-message")}
            textButton={t("permission-delete-button")}
           />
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
              <FontAwesomeIcon icon={faPencil} size="xs" className='text-secondary p-2 hover:shadow-lg' onClick={() => changeView(permission?.id ?? "")} />
            </div>
            <div className='flex flex-row justify-end'>
                <p className="hover:cursor-pointer" onClick={() => setOpen(true)}>
                {isDeleting &&
                    <span className="m-1 justify-end">
                      <CircularProgress size={15} />
                    </span>
                  }
                    <FontAwesomeIcon icon={faTrash} size="xs" className='text-secondary p-2 hover:shadow-lg' />
                </p>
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
