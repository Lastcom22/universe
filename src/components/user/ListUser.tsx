/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import { Collapse, Chip } from '@mui/material';
import { useTranslations } from 'next-intl';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import UserCard from '@/components/ui-component/UserCard';
import Pagination from '@/components/ui-component/Pagination';
import { useState } from 'react';
import React from 'react';

type filterDate = {
  createdByIdea?: {
    some?: {
      active: boolean;
    };
  };
  createdAt?: {
    gte?: string;
    lte?: string;
  };
};


const ListUser = () => {
  const t = useTranslations('ListUser');
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
  const [openDate, setOpenDate] = useState(false);
  const [openType, setOpenType] = useState(false);
  const [filterType, setFilterType] = useState(false);


  const elementsPerPage = 8;

  const [filter, setFilter] = useState<filterDate>({
    createdByIdea: {},
    createdAt: {
    }
  });

  const {
    data: usersData,
    isLoading,
    error
  } = api.users.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    where: filter as filterDate
  });

  const [users, totalUsers] = isLoading ? [[], 0] : usersData ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  const [filterDate, setFilterDate] = useState([
    { name: t('filters.24h'), value: 1, active: false },
    { name: t('filters.7day'), value: 7, active: false },
    { name: t('filters.30day'), value: 30, active: false }
  ]);

  const OnchangeFilterDate = (val: number) => {
    const updatedFilterDate = filterDate.map((filter) => ({
      ...filter,
      active: filter.value === val
    }));
    setFilterDate(updatedFilterDate);

    const Dategte = new Date();
    const endDate = new Date();

    Dategte.setDate(Dategte.getDate() - val);

    const gte = Dategte.toISOString();
    const lte = endDate.toISOString();

    setFilter({ ...filter, createdAt: { gte, lte } });
  };

  const DeleteFilter = () => {
    const updatedFilterDate = filterDate.map((filter) => ({
      ...filter,
      active: false
    }));
    setFilterDate(updatedFilterDate);
    setFilter({ ...filter, createdAt: {} });
  };

  const onchangeInn = () => {
    console.log(filterType);
    if (!filterType) {
      setFilter({ ...filter, createdByIdea: { some: { active: true } } });
    } else {
      setFilter({ ...filter, createdByIdea: {} });
    }
    setFilterType(!filterType);
  };

  console.log(filter);

  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
     <div className="ideation-top fixed inset-x-0 z-10 mt-16 w-full">
        <div className="mx-0 flex justify-center gap-4 bg-neutral-200 p-2 text-sm">
          <div className="mx-4 flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenDate(!openDate)}>
            {t('filters.forDate')}{' '}
            {openDate ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}{' '}
          </div>
          <div className="mx-4 flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenType(!openType)}>
            {t('filters.forTypeUser')}
            {openType ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
        </div>
      </div>
      <Collapse in={openDate} timeout="auto" className="cursor-pointer rounded-lg bg-neutral-200 px-4 py-1">
        <div className="flex flex-wrap justify-center p-4 ">
          {filterDate.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {item.active ? (
                <Chip style={{ backgroundColor: '#008489', color: 'white' }} label={item.name} onDelete={() => DeleteFilter()} />
              ) : (
                <Chip
                  sx={{
                    '& .MuiChip-label': {
                      display: 'block',
                      whiteSpace: 'normal'
                    },
                    backgroundColor: '#ffffff'
                  }}
                  label={item.name}
                  onClick={() => OnchangeFilterDate(item.value)}
                />
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openType} timeout="auto" className="mb-10 cursor-pointer rounded-lg border-t border-white bg-neutral-200 px-4 py-1">
        <div className="flex flex-wrap justify-center p-4 ">
          <div className="mb-2 mr-2">
            {filterType ? (
              <Chip style={{ backgroundColor: '#008489', color: 'white' }} label={t('filters.innovative')} onDelete={onchangeInn} />
            ) : (
              <Chip
                sx={{
                  '& .MuiChip-label': {
                    display: 'block',
                    whiteSpace: 'normal'
                  },
                  backgroundColor: '#ffffff'
                }}
                label={t('filters.innovative')}
                onClick={onchangeInn}
              />
            )}
          </div>
        </div>
      </Collapse>
      <div className="w-full">
      <h3 className="mb-4 mt-16">{t('users')}</h3>
        <div className="grid grid-cols-4 gap-x-4 gap-y-12 max-sm:grid-cols-1">
          {users?.map((user) => {
            return <UserCard key={`user-${user.id}`} user={user} />;
          })}
        </div>
        <div className="mt-5 flex justify-end">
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
      </div>
    </>
  );
};


export default ListUser;