/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import UserCard from '@/components/ui-component/UserCard';
import Pagination from '@/components/ui-component/Pagination';
import { useState } from 'react';


const ListUser = () => {
  const t = useTranslations('ListUser');
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
  
  const elementsPerPage = 8;
  
  const { data: usersData, isLoading, error } = api.users.getAll.useQuery({
      take: elementsPerPage,
      skip:currentPage * elementsPerPage
    });
    
  const [users, totalUsers] = isLoading ? [[], 0] : usersData ?? [[], 0];
    
  const viewing = elementsPerPage * (currentPage + 1);

  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="w-full">
        <h3 className='mb-5'>{t('users')}</h3>
        <div className='grid grid-cols-4 gap-x-4 gap-y-12'>
          {users?.map((user) => {
            return <UserCard key={`user-${user.id}`} user={user}/>
          })}
        </div>
        <Pagination
              viewing={viewing > totalUsers ? totalUsers : viewing}
              total={totalUsers}
              elementsPerPage={elementsPerPage}
              currentPage={currentPage}
              isFirst={currentPage === 0}
              isLast={(currentPage + 1) * elementsPerPage >= totalUsers}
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
                  const page = tmp * elementsPerPage > totalUsers ? totalUsers / elementsPerPage - 1 : tmp;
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
                const page = Math.ceil(totalUsers / elementsPerPage) - 1;
                router.query.page = page.toString();
                void router.push(router);
                setCurrentPage(page);
              }}
            />
        </div>
    </>
  );
};


export default ListUser;