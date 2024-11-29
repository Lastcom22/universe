import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { faPencil, faEye, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { List, ListItem, ListItemText } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Pagination from '@/components/ui-component/Pagination';
import InputText from '@/components/ui-component/InputText';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import { CircularProgress } from '@mui/material';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

const ListPermission = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('Permissions');

  const router = useRouter();
  const [filterName, setFilterName] = useState<string>();
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 20;
  const { data, isLoading, refetch } = api.permission.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filterName: filterName
  });

  const [permissions, totalPermissions] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<string>('');

  const dialogRef = useRef();

  const deletePermissionMutate = api.permission.delete.useMutation();

  const changeView = (id: string, view: string) => {
    void router.push(`/admin/config/permissions/${id}/${view}`);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const doDelete = () => {
    handleClose();

    setIsDeleting(true);
    deletePermission()
      .catch(() => console.error('refetch error'))
      .finally(() => {
        setIsDeleting(false);
        void refetch();
      });
  };

  const deletePermission = async () => {
    await deletePermissionMutate.mutateAsync({ id: permissionToDelete });
  };

  const isAllowed = checkPermission('view_permission');
  const isAllowedToUpdate = checkPermission('update_permission');
  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={doDelete}
            messageDialog={t('permission-delete-message')}
            textButton={t('permission-delete-button')}
          />
          <div className="justify-first flex sm:w-2/3">
            <h1 className="mt-7 w-2/3">{t('permissions')}</h1>
            <div className="w-1/3">
              <InputText
                type="text"
                id="filter-permissions"
                className="rounded-md px-4 py-2 focus:outline-none"
                placeholder={t('write_name_identifier_filter')}
                onChange={(val: string) => {
                  setFilterName(val);
                }}
              />
            </div>
          </div>
          <div className="flex flex-row bg-white px-5 pb-10 shadow shadow-gray-400 sm:w-4/6">
            {!isLoading && (
              <List className="w-full">
                {permissions.map((p) => {
                  return (
                    <ListItem
                      key={p.id}
                      secondaryAction={
                        <div className="max-sm:-mr-4">
                          {isAllowedToUpdate && (
                            <FontAwesomeIcon
                              icon={faPencil as IconProp}
                              size="xs"
                              className="px-2 hover:cursor-pointer"
                              onClick={() => changeView(p.id, 'update')}
                            />
                          )}
                          <FontAwesomeIcon
                            icon={faEye as IconProp}
                            size="xs"
                            className="px-2 hover:cursor-pointer"
                            onClick={() => changeView(p.id, 'view')}
                          />
                          {isDeleting && (
                            <span className="m-1 justify-end">
                              <CircularProgress size={15} />
                            </span>
                          )}
                          {isAllowedToUpdate && (
                            <FontAwesomeIcon
                              icon={faTrash as IconProp}
                              size="xs"
                              className="px-2 hover:cursor-pointer"
                              onClick={() => {
                                setPermissionToDelete(p.id);
                                setOpen(true);
                              }}
                            />
                          )}
                        </div>
                      }
                    >
                      <ListItemText className="">
                        <div style={{ wordBreak: 'break-all' }} className="max-sm:w-3/4">
                          {' '}
                          {p.name} ({p.identifier})
                        </div>
                      </ListItemText>
                    </ListItem>
                  );
                })}
              </List>
            )}
          </div>
          <div className="flex justify-end sm:w-4/6">
            <Pagination
              viewing={viewing > totalPermissions ? totalPermissions : viewing}
              total={totalPermissions}
              elementsPerPage={elementsPerPage}
              currentPage={currentPage}
              isFirst={currentPage === 0}
              isLast={(currentPage + 1) * elementsPerPage >= totalPermissions}
              goToPage={(pageNum: number) => () => {
                router.query.page = pageNum.toString();
                void router.push(router);
                setCurrentPage(pageNum);
              }}
              prevPage={() =>
                setCurrentPage((prev) => {
                  const tmp = prev - 1;
                  const page = tmp < 0 ? 0 : tmp;
                  router.query.page = page.toString();
                  void router.push(router);
                  return page;
                })
              }
              nextPage={() =>
                setCurrentPage((prev) => {
                  const tmp = prev + 1;
                  const page = tmp * elementsPerPage > totalPermissions ? totalPermissions / elementsPerPage - 1 : tmp;
                  router.query.page = page.toString();
                  void router.push(router);
                  return page;
                })
              }
              firstPage={() => {
                router.query.page = '0';
                void router.push(router);
                setCurrentPage(0);
              }}
              lastPage={() => {
                const page = Math.ceil(totalPermissions / elementsPerPage) - 1;
                router.query.page = page.toString();
                void router.push(router);
                setCurrentPage(page);
              }}
            />
          </div>
        </>
      )}
    </>
  );
};

export default withPermission(ListPermission);
