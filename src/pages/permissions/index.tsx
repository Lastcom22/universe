/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import Layout from '@/layout';
import { type ReactElement, useState, useMemo } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import PaginationButton from '@/components/ui-component/PaginationButton';
import { faAngleRight, faAngleLeft, faAnglesRight, faAnglesLeft, faEye } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { type Prisma } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Pagination from '@/components/ui-component/Pagination';

type PermissionWhereInput = Prisma.PermissionWhereInput;

type FilterType = {
    OR?: {
      name?: { contains?: string };
      identification?: { contains?: string };
    }[];
  statusId?: string;
};

const Permissions = ({}) => {

  const t = useTranslations('Permissions');

  const router = useRouter();
  const [filters, setFilters] = useState<PermissionWhereInput>({ AND: [] });
  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

  const elementsPerPage = 8;
  const { data, isLoading } = api.permission.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage /* TODO CARLOS filters: {filters} as FilterType*/
  });

  const [permissions, totalPermissions] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const changeView = (id: string, view: string) => {
    router.push(`/permissions/${id}/${view}`);
  };

  return (
    <>
      <h1 className="flex justify-first w-8/12">{t('permissions')}</h1>
      <div className="flex w-4/6 flex-row bg-white px-5 pb-10 shadow shadow-gray-400">
        {!isLoading && (
          <List className='w-full'>
            {permissions.map((p) => {
              return (
                <ListItem>
                  <ListItemText className="grow w-60">{p.name} </ListItemText>
                  <div className='w-full flex justify-end'>
                    <ListItemButton className="flex-none" onClick={() => changeView(p.id, 'update')}>
                      <FontAwesomeIcon icon={faPencil} size="xs" />
                    </ListItemButton>
                    <ListItemButton className="flex-none" onClick={() => changeView(p.id, 'view')}>
                      <FontAwesomeIcon icon={faEye} size="xs" />
                    </ListItemButton>
                </div>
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
