/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { Collapse } from '@mui/material';
import { useTranslations } from 'next-intl';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import UserCard from '@/components/ui-component/UserCard';
import Pagination from '@/components/ui-component/Pagination';
import { useRef, useState } from 'react';
import React from 'react';
import ChipFilter from '../ui-component/ChipFilter';
import { type EdgeConfig } from '@/types/edge_config';
import SearchUsers from '../ui-component/UserSearcher/SearchUsers';
import type { Idea, User } from '@prisma/client';
import Advice from '../ui-component/Advice';
import { pickColorBasedOnBackground } from '@/utils/color';
import { env } from '@/env.mjs';

interface UserOrderByWithRelationInput {
  createdAt?: 'asc' | 'desc' | undefined;
  ideas?: { _count?: 'asc' | 'desc' | undefined } | undefined;
  totalKarma?: 'asc' | 'desc' | undefined;
  name?: 'asc' | 'desc' | undefined;
}

type filterDate = {
  OR?: [
    {
      name: {
        contains: string;
        mode: 'insensitive';
      };
    },
    {
      details: {
        OR: [
          {
            firstName: {
              contains: string;
              mode: 'insensitive';
            };
          },
          {
            firstLastName: {
              contains: string;
              mode: 'insensitive';
            };
          }
        ];
      };
    }
  ];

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

type UserSort = User & {
  ideas: Idea[];
};

type OrderBy = {
  field: (user: UserSort) => unknown;
  fieldName: string;
  direction: 'asc' | 'desc';
};

const ASC = 'asc';
const DESC = 'desc';

const ListUser = ({ settings }: { settings: EdgeConfig }) => {
  //settings
  const textSearchInputRef = useRef<HTMLInputElement>(null);

  const userPerPage = settings.listings.users_per_page;
  const cmsDisabled = settings.cms.innovation_portal_level === 'false';

  const t = useTranslations('ListUser');
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
  const [openDate, setOpenDate] = useState(false);
  const [openType, setOpenType] = useState(false);
  const [filterType, setFilterType] = useState(false);

  const [sort, setSort] = useState<UserOrderByWithRelationInput>({
    createdAt: 'desc'
  });

  const orderOptions: { [option: string]: OrderBy } = {
    createdAt: { field: (user: UserSort) => user.createdAt, direction: DESC, fieldName: 'createdAt' },
    withIdeas: { field: (user: UserSort) => user.ideas, direction: DESC, fieldName: 'ideas' },
    moreKarma: { field: (user: UserSort) => user.totalKarma, direction: DESC, fieldName: 'totalKarma' },
    byName: { field: (user: UserSort) => user.name, direction: ASC, fieldName: 'name' }
  };
  const urlSearch = router.query.search !== undefined ? (router.query.search as string) : '';
  const urlOrder = router.query.order !== undefined ? (router.query.order as string) : 'createdAt'!;

  const elementsPerPage = parseInt(userPerPage);

  const [filter, setFilter] = useState<filterDate>({});

  const {
    data: usersData,
    isLoading,
    error
  } = api.users.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    where: filter as filterDate,
    sort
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
    if (!filterType) {
      setFilter({ ...filter, createdByIdea: { some: { active: true } } });
    } else {
      setFilter({ ...filter, createdByIdea: {} });
    }
    setFilterType(!filterType);
  };

  const onSortChange = (value: string) => {
    if (orderOptions.hasOwnProperty(value)) {
      router.query.order = value;
      void router.push(router);

      const orderOpt = orderOptions[value]!;
      if (value === 'withIdeas') {
        handleSortChange({
          [orderOpt.fieldName]: {
            _count: orderOpt.direction ?? 'asc'
          }
        });
      } else {
        handleSortChange({ [orderOpt.fieldName]: orderOpt.direction ?? 'asc' });
      }
    }
  };

  const handleSortChange = (newSort: UserOrderByWithRelationInput) => {
    setSort(newSort);
  };

  const handleSearch = () => {
    if (!textSearchInputRef.current) {
      return;
    }

    const value = textSearchInputRef.current.value;

    router.query.search = value;
    void router.push(router);

    setFilter({
      OR: [
        {
          name: {
            contains: value,
            mode: 'insensitive'
          }
        },
        {
          details: {
            OR: [
              {
                firstName: {
                  contains: value,
                  mode: 'insensitive'
                }
              },
              {
                firstLastName: {
                  contains: value,
                  mode: 'insensitive'
                }
              }
            ]
          }
        }
      ]
    });
  };

  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  return (
    <>
      <div
        className={`inset-x-0 ${cmsDisabled ? 'z-50' : 'z-10'} w-full sm:ideation-top sm:fixed ${
          cmsDisabled ? '-mt-10' : 'max-sm:-mt-10 sm:mt-14 sm:bg-neutral-200'
        }`}
        style={{ color: pickColorBasedOnBackground(env.NEXT_PUBLIC_HEADER_COLOR ?? '#FFFFFF') }}
      >
        <div className="w-10/12 p-2">
          <div className={`mx-auto flex w-64 ${cmsDisabled ? '' : 'border-t border-white pt-3'}  text-center text-sm`}>
            <div className="flex text-xs hover:cursor-pointer hover:text-secondary" onClick={() => setOpenDate(!openDate)}>
              {t('filters.forDate')}
              {openDate ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}{' '}
            </div>
            <div className="mx-4 flex text-xs hover:cursor-pointer hover:text-secondary" onClick={() => setOpenType(!openType)}>
              {t('filters.forTypeUser')}
              {openType ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
            </div>
          </div>
        </div>
        <Collapse in={openDate} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-9px]">
          <div className="flex flex-wrap justify-center p-4 ">
            {filterDate.map((item, index) => (
              <div key={index} className="mb-2 mr-2">
                <ChipFilter
                  active={item.active}
                  label={item.name}
                  onDelete={() => DeleteFilter()}
                  onClick={() => OnchangeFilterDate(item.value)}
                />
              </div>
            ))}
          </div>
        </Collapse>
        <Collapse in={openType} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-5px]">
          <div className="flex flex-wrap justify-center p-4 ">
            <div className="mb-2 mr-2">
              <ChipFilter active={filterType} label={t('filters.innovative')} onDelete={onchangeInn} onClick={onchangeInn} />
            </div>
          </div>
        </Collapse>
      </div>
      <div className="w-full">
        <SearchUsers
          cmsDisabled={cmsDisabled}
          handleSearch={handleSearch}
          onSortChange={onSortChange}
          textSearchInputRef={textSearchInputRef}
          urlOrder={urlOrder}
          urlSearch={urlSearch}
        />
        {isLoading && <>Cargando...</>}
        {!isLoading && users && users.length > 0 ? (
          <div className="grid gap-x-4 gap-y-12 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            {users?.map((user) => {
              return <UserCard key={`user-${user.id}`} user={user} setting={settings} />;
            })}
          </div>
        ) : (
          !isLoading && (
            <Advice
              parentClassName="flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5 my-5"
              className="flex-1"
              advice={t('filters.advice')}
            />
          )
        )}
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
