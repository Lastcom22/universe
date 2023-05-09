/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { faPencil, faEye, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { type GetServerSidePropsContext } from 'next';
import { List, ListItem, ListItemText } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Pagination from '@/components/ui-component/Pagination';
import InputText from '@/components/ui-component/InputText';
import { useRef } from 'react';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import { CircularProgress } from '@mui/material';
import * as React from 'react';

const Permissions = ({}) => {

  const t = useTranslations('Permissions');

  const router = useRouter();
  const [filterName, setFilterName] = useState<string>();
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 8;
  const { data, isLoading, refetch } = api.permission.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    filterName: filterName 
  });

  const [permissions, totalPermissions] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const [open, setOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [permissionToDelete, setPermissionToDelete] = useState<string>("")

  const dialogRef = useRef();

  const deletePermissionMutate = api.permission.delete.useMutation();

  const changeView = (id: string, view: string) => {
    void router.push(`/permissions/${id}/${view}`);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const doDelete = () => {
    handleClose();

    setIsDeleting(true)
    deletePermission()
        .catch(() => console.error("refetch error"))
        .finally(() => {
          setIsDeleting(false)
          void refetch()
        })
  };

  const deletePermission = async () => {
    await deletePermissionMutate.mutateAsync({id: permissionToDelete })
  }

  return (
    <>
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={doDelete}
        messageDialog={t("permission-delete-message")}
        textButton={t("permission-delete-button")}
      />
      <div className="flex justify-first w-2/3">
        <h1 className="w-2/3 mt-7">
          {t('permissions')}  
        </h1>
        <div className="w-1/3">
          <InputText
              type="text"
              id="filter-permissions"
              className="rounded-md px-4 py-2 focus:outline-none"
              placeholder={t('write_name_identifier_filter')}
              onChange={(val: string) => {
                setFilterName(val)
              }}
            />
          </div>
      </div>
      <div className="flex w-4/6 flex-row bg-white px-5 pb-10 shadow shadow-gray-400">
        {!isLoading && (
          <List className='w-full'>
            {permissions.map((p) => {
              return (
                <ListItem key={p.id} secondaryAction={
                  <>
                    <FontAwesomeIcon icon={faPencil} size="xs" className="px-2 hover:cursor-pointer" onClick={() => changeView(p.id, 'update')}/>
                    <FontAwesomeIcon icon={faEye} size="xs" className="px-2 hover:cursor-pointer" onClick={() => changeView(p.id, 'view')}/>
                    {isDeleting &&
                    <span className="m-1 justify-end">
                      <CircularProgress size={15} />
                    </span>
                  }
                    <FontAwesomeIcon icon={faTrash} size="xs" className='px-2 hover:cursor-pointer' onClick={() => {setPermissionToDelete(p.id);setOpen(true)}} />
                  </>
                }> 
                  <ListItemText>{p.name} ({p.identifier})</ListItemText>
                </ListItem>
              );
            })}
          </List>
        )}
      </div>
      <div className='flex w-4/6 justify-end'>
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
  );
};

// 1. getLayout, this defines the type of layout to use: main,minimal,noauth
Permissions.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

// 2. messages, this is an array that defines the available list of namespaces for fetching messages
Permissions.messages = ['Permissions', "Pagination", ...Layout.messages];

export default Permissions;

// 3. getStaticProps, this allows us to provide props from the server
// these props MUST be serializable, and are used to generate a static page
// examples of this could be provide an idea data from database for the view page,
// which will make the page static and cacheable
// messages are a good prop to pass through this function too.

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Permissions.messages);

  return {
    props: {
      messages
    }
  };
}
