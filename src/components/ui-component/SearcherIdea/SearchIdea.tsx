/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import type {
  Idea,
  IdeaTag,
  Category,
  User,
  IdeaToUser,
  LifeCycle,
  Comment as prismaComment,
  LifeCycleGroup,
  Prisma,
  IdeaToLanguage,
  IdeaToContest,
  ValueExtraField
} from '@prisma/client';
import { IconButton } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { faMapLocation } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Collapse, Chip } from '@mui/material';

import InputText from '@/components/ui-component/InputText';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Mapa from './IdeasMap';
import Button from '../Button';
import { api } from '@/utils/api';

type IdeaWhereInput = Prisma.IdeaWhereInput;
type IdeaOrderByWithRelationInput = Prisma.IdeaOrderByWithRelationInput;

type IdeaProps = {
  createdBy: User;
  category: Category;
  status: LifeCycle;
  comments: prismaComment[];
  userInteractions: IdeaToUser[];
  ideaToContest: IdeaToContest[];
  valueExtraField: ValueExtraField[];
  authors: User[];
  tags: IdeaTag[];
  ideaInfo: IdeaToLanguage[];
} & Idea;

type LifeCycleProps = {
  lifeCycle: LifeCycle[];
} & LifeCycleGroup;

interface Props {
  loading: boolean;
  details: IdeaProps[] | undefined;
  lifeCycleGroupData: LifeCycleProps[] | undefined;
  appliedFilters: IdeaWhereInput[];
  handleFilterChange: (newFilters: IdeaWhereInput) => void;
  handleSortChange: (newSort: IdeaOrderByWithRelationInput) => void;
}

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
  category?: {
    in?: string[]; 
  };
};

type FilterState = {
  [languageName: string]: string[];
};

type Indexable<T> = { [key: string]: T };

const ASC = 'asc';
const DESC = 'desc';

function ideaContainsText(text: string) {
  const lowerText = text.toLowerCase();

  return (idea: IdeaProps) => {
    const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0]!;
    return ideaInfo?.title?.toLowerCase().includes(lowerText) || ideaInfo?.description?.toLowerCase().includes(lowerText);
  };
}

type OrderBy = {
  field: (idea: Idea) => unknown;
  fieldName: string;
  direction: 'asc' | 'desc';
};

function sortIdeas(order: OrderBy) {
  return (ideaA: Idea, ideaB: Idea) => {
    const fieldA = order.field(ideaA) as string;
    const fieldB = order.field(ideaB) as string;

    return fieldA < fieldB ? -1 * (order.direction === 'asc' ? 1 : -1) : fieldA > fieldB ? 1 * (order.direction === 'asc' ? 1 : -1) : 0;
  };
}

const AVAILABLE_FILTER_FIELDS = ['statusId'];
const getFilteringFieldsFromApplied = (appliedFilters: IdeaWhereInput[]) => {
  const fields = appliedFilters.reduce((acc, filter) => {
    const filterName = Object.keys(filter)[0] ?? '';
    if (AVAILABLE_FILTER_FIELDS.includes(filterName)) {
      return { ...acc, statusId: (filter as Indexable<any>)[filterName] };
    }
    return acc;
  }, {});
  return fields;
};

function SearchIdea({ loading, details, lifeCycleGroupData, handleFilterChange, handleSortChange, appliedFilters }: Props) {
  const t = useTranslations('Ideas');
  const textSearchInputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const orderOptions: { [option: string]: OrderBy } = {
    more_comments: { field: (idea: Idea) => idea.totalComments, direction: DESC, fieldName: 'totalComments' },
    less_comments: { field: (idea: Idea) => idea.totalComments, direction: ASC, fieldName: 'totalComments' },
    more_views: { field: (idea: Idea) => idea.totalViews, direction: DESC, fieldName: 'totalViews' },
    less_views: { field: (idea: Idea) => idea.totalViews, direction: ASC, fieldName: 'totalViews' },
    recent: { field: (idea: Idea) => idea.createdAt, direction: DESC, fieldName: 'createdAt' }
  };

  const urlSearch = router.query.search !== undefined ? (router.query.search as string) : '';
  const urlOrder = router.query.order !== undefined ? (router.query.order as string) : 'recent'!;

  const [searchField, setSearchField] = useState(urlSearch);
  const [filters, setFilters] = useState<IdeaWhereInput[]>(appliedFilters);
  const [filteringFields, setFilteringFields] = useState(getFilteringFieldsFromApplied(appliedFilters));
  const [order, setOrder] = useState<OrderBy>(orderOptions[urlOrder]!);

  const { data: language, isLoading: loadingLanguage } = api.language.getAll.useQuery();

  const { data: categorys, isLoading: loadingCategory } = api.category.getAll.useQuery();

  const { data: status, isLoading: loadingStatus } = api.lifeCycle.getAll.useQuery();

  const { data: location, isLoading: loadingLocation } = api.users.getByIdeas.useQuery();

  const { data: contest, isLoading: loadingContest } = api.contest.getAll.useQuery();

  const { data: tags, isLoading: loadingTags } = api.tag.getAll.useQuery();

  const uniqueCountrySet = new Set();

  location?.forEach((array) => {
    array.forEach((item) => {
      const country = item?.details?.cities?.Countries;
      if (country) {
        // Verifica si el país con el mismo ID ya existe en el conjunto.
        if (!uniqueCountrySet.has(country.id)) {
          uniqueCountrySet.add(country.id);
        }
      }
    });
  });

  // Paso 2: Convierte el Set nuevamente en un array de objetos de países únicos sin anidaciones adicionales.
  const uniqueCountries = Array.from(uniqueCountrySet)
    .map((countryId) => {
      return location
        ?.map((array) => array.find((item) => item?.details?.cities?.Countries?.id === countryId))
        .filter(Boolean)
        .map((item) => item?.details?.cities?.Countries);
    })
    .flat();

  console.log(uniqueCountries);

  const [activeFilters, setActiveFilters] = useState<FilterState>({});

  const [openLanguage, setOpenLanguage] = useState(false);
  const [openOthers, setOpenOthers] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const [openLocation, setOpenLocation] = useState(false);
  const [openContest, setOpenContest] = useState(false);
  const [openTags, setOpenTags] = useState(false);

  const [filter, setFilter] = useState<filterDate>({
    createdByIdea: {},
    createdAt: {}
  });

  const [filterDate, setFilterDate] = useState([
    { name: t('filters.24h'), value: 1, active: false },
    { name: t('filters.7day'), value: 7, active: false },
    { name: t('filters.30day'), value: 30, active: false }
  ]);

  useEffect(() => {
if (activeFilters['category']){
  setFilter({...filter, category: {in: activeFilters['category']} })
}

  },[activeFilters])

  console.log(filter)

  const DeleteFilter = () => {
    const updatedFilterDate = filterDate.map((filter) => ({
      ...filter,
      active: false
    }));
    setFilterDate(updatedFilterDate);
    setFilter({ ...filter, createdAt: {} });
  };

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

  const handleFilterClick = (languageId: string, languageName: string) => {
    if (activeFilters[languageName]?.includes(languageId)) {
      const updatedFilters = {
        ...activeFilters,
        [languageName]: activeFilters[languageName]!.filter((id) => id !== languageId)
      };
      setActiveFilters(updatedFilters);
    } else {
      const updatedFilters = {
        ...activeFilters,
        [languageName]: [...(activeFilters[languageName] || []), languageId]
      };
      setActiveFilters(updatedFilters);
    }
  };

  const [openMap, setOpenMap] = useState(false);

  const filteredIdeas = useMemo(() => details?.filter(ideaContainsText(searchField)).sort(sortIdeas(order)), [details, order, searchField]);

  const onSortChange = (value: string) => {
    if (orderOptions.hasOwnProperty(value)) {
      router.query.order = value;
      void router.push(router);

      const orderOpt = orderOptions[value]!;
      handleSortChange({ [orderOpt.fieldName]: orderOpt.direction ?? 'asc' });
      setOrder(orderOptions[value]!);
    }
  };

  const onFilterChange = (field: string) => (filterItemId: string) => {
    const newFilteringFields = Object.keys(filteringFields).reduce((acc, f) => {
      return { ...acc, [f]: f === field ? filterItemId : (filteringFields as Indexable<IdeaWhereInput>)[f] };
    }, {});

    setFilteringFields(newFilteringFields);

    setFilters((old) => {
      const newFilters = old.reduce((acc, filter) => {
        if (filter.hasOwnProperty(field)) {
          return acc;
        }
        return [...acc, filter];
      }, [] as IdeaWhereInput[]);
      return [...newFilters, { [field]: filterItemId }];
    });
  };

  const handleSearch = () => {
    if (!textSearchInputRef.current) {
      return;
    }
    const value = textSearchInputRef.current.value;

    if (value.length) {
      router.query.search = value;
      void router.push(router);

      setSearchField(value);
      setFilters((old) => {
        const newFilters = old.reduce((acc, filter) => {
          if (filter.hasOwnProperty('OR')) {
            const OR = filter.ideaInfo?.some?.OR as IdeaWhereInput[];
            if (OR.length === 2 && OR[0]!.hasOwnProperty('title') && OR[1]!.hasOwnProperty('description')) {
              return acc;
            }
          }
          return [...acc, filter];
        }, [] as IdeaWhereInput[]);
        return [...newFilters, { ideaInfo: { some: { OR: [{ title: { contains: value } }, { description: { contains: value } }] } } }];
      });
    } else {
      const { query } = router;
      const params = { ...query };
      delete router.query.search;
      void router.push(params);

      setSearchField(value);
      setFilters((old) => {
        const newFilters = old.reduce((acc, filter) => {
          if (filter.hasOwnProperty('OR')) {
            const OR = filter.OR as IdeaWhereInput[];
            if (OR.length === 2 && OR[0]!.hasOwnProperty('title') && OR[1]!.hasOwnProperty('description')) {
              return acc;
            }
          }
          return [...acc, filter];
        }, [] as IdeaWhereInput[]);
        return newFilters;
      });
    }
  };

  const filterChangeCallback = useCallback(handleFilterChange, [handleFilterChange]);
  useEffect(() => {
    filterChangeCallback({ AND: filters.filter((item) => (Array.isArray(item) ? item.length : true)) });
  }, [filters, filterChangeCallback]);

  interface OptionsProps {
    value: string;
    text: string;
  }
  const lifeCycles: OptionsProps[] =
    lifeCycleGroupData?.reduce((acc, item) => {
      return [...acc, ...item.lifeCycle.map((lc) => ({ value: lc.id, text: lc.name }))];
    }, [] as OptionsProps[]) ?? [];

  return (
    <>
      <div className="ideation-top fixed inset-x-0 z-10 mt-16 w-full">
        <div className="mx-0 flex flex-wrap justify-center gap-4 bg-neutral-200 p-2 text-sm">
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenLanguage(!openLanguage)}>
            {t('filters.language')}
            {openLanguage ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenCategory(!openCategory)}>
            {t('filters.Category')}
            {openCategory ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenStatus(!openStatus)}>
            {t('filters.status')}
            {openStatus ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenLocation(!openLocation)}>
            {t('filters.location')}
            {openLocation ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenContest(!openContest)}>
            {t('filters.contest')}
            {openContest ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenTags(!openTags)}>
            {t('filters.tags')}
            {openTags ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
          <div className="flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenOthers(!openOthers)}>
            {t('filters.others')}
            {openOthers ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </div>
        </div>
      </div>
      <Collapse in={openLanguage} timeout="auto" className="mt-22 cursor-pointer rounded-lg bg-neutral-200 px-4 py-1 lg:mt-2">
        <div className="flex flex-wrap justify-center p-4 ">
          {language?.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {activeFilters['language']?.includes(item.id) ? (
                <Chip
                  style={{ backgroundColor: '#008489', color: 'white' }}
                  label={item.name}
                  onDelete={() => handleFilterClick(item.id, 'language')}
                />
              ) : (
                <>
                  <Chip
                    sx={{
                      backgroundColor: '#ffffff'
                    }}
                    label={item.name}
                    onClick={() => handleFilterClick(item.id, 'language')}
                  />
                </>
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openCategory} timeout="auto" className="cursor-pointer rounded-lg bg-neutral-200 px-4 py-1">
        <div className="flex flex-wrap justify-center p-4 ">
          {categorys?.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {activeFilters['category']?.includes(item.id) ? (
                <Chip
                  style={{ backgroundColor: '#008489', color: 'white' }}
                  label={item.name}
                  onDelete={() => handleFilterClick(item.id, 'category')}
                />
              ) : (
                <Chip
                  sx={{
                    backgroundColor: '#ffffff'
                  }}
                  label={item.name}
                  onClick={() => handleFilterClick(item.id, 'category')}
                />
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openStatus} timeout="auto" className="cursor-pointer rounded-lg bg-neutral-200 px-4 py-1">
        <div className="flex flex-wrap justify-center p-4 ">
          {status?.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {activeFilters['status']?.includes(item.id) ? (
                <Chip
                  style={{ backgroundColor: '#008489', color: 'white' }}
                  label={item.name}
                  onDelete={() => handleFilterClick(item.id, 'status')}
                />
              ) : (
                <Chip
                  sx={{
                    backgroundColor: '#ffffff'
                  }}
                  label={item.name}
                  onClick={() => handleFilterClick(item.id, 'status')}
                />
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openLocation} timeout="auto" className="cursor-pointer rounded-lg bg-neutral-200 px-4 py-1">
        <div className="flex flex-wrap justify-center p-4 ">
          {uniqueCountries?.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {activeFilters['location']?.includes(item!.id) ? (
                <Chip
                  style={{ backgroundColor: '#008489', color: 'white' }}
                  label={item!.name}
                  onDelete={() => handleFilterClick(item!.id, 'location')}
                />
              ) : (
                <Chip
                  sx={{
                    backgroundColor: '#ffffff'
                  }}
                  label={item!.name}
                  onClick={() => handleFilterClick(item!.id, 'location')}
                />
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openContest} timeout="auto" className="cursor-pointer rounded-lg bg-neutral-200 px-4 py-1">
        <div className="flex flex-wrap justify-center p-4 ">
          {contest?.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {activeFilters['contest']?.includes(item.id) ? (
                <Chip
                  style={{ backgroundColor: '#008489', color: 'white' }}
                  label={item.contestInfo[0]?.title ?? ''}
                  onDelete={() => handleFilterClick(item.id, 'contest')}
                />
              ) : (
                <Chip
                  sx={{
                    backgroundColor: '#ffffff'
                  }}
                  label={item.contestInfo[0]?.title ?? ''}
                  onClick={() => handleFilterClick(item.id, 'contest')}
                />
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openTags} timeout="auto" className="mt-[-40px] cursor-pointer rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-15px]">
        <div className="flex flex-wrap justify-center p-4 ">
          {tags?.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {activeFilters['tag']?.includes(item.id) ? (
                <Chip
                  style={{ backgroundColor: '#008489', color: 'white' }}
                  label={item.name}
                  onDelete={() => handleFilterClick(item.id, 'contest')}
                />
              ) : (
                <Chip
                  sx={{
                    backgroundColor: '#ffffff'
                  }}
                  label={item.name}
                  onClick={() => handleFilterClick(item.id, 'tag')}
                />
              )}
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openOthers} timeout="auto" className="mt-[-25px] cursor-pointer rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-21px]">
        <div className="flex flex-wrap justify-center p-4 ">
          {filterDate.map((item, index) => (
            <div key={index} className="mb-2 mr-2">
              {item.active ? (
                <Chip style={{ backgroundColor: '#008489', color: 'white' }} label={item.name} onDelete={() => DeleteFilter()} />
              ) : (
                <Chip
                  sx={{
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
      <div>
        <div className="mb-8 mt-9 grid grid-cols-3 max-sm:grid-cols-1">
          <SelectWithTitle
            onChange={onFilterChange('statusId')}
            containerClassName="my-0 flex-1"
            id="filter-status"
            options={lifeCycles}
            value={filteringFields?.statusId ?? lifeCycles.length > 0 ? lifeCycles[0]?.value : undefined}
            label={t('filter_status')}
          />
        </div>
        <div className="mb-8 grid grid-cols-4 max-sm:grid-cols-1">
          <h1 className="my-8 mt-10 flex gap-0">{t('description')}</h1>
          <div className="p-9 ">
            <Button
              classButton="text-white"
              onClick={() => setOpenMap(!openMap)}
              primary
              iconRight={faMapLocation}
              type="submit"
              label={openMap ? t('closeMap') : t('openMap')}
            />
          </div>
          <div className="flex gap-0">
            <InputText
              ref={textSearchInputRef}
              className="my-0 p-3"
              containerClassName="my-0 flex-1"
              type="search"
              placeholder="Search Idea"
              defaultValue={urlSearch}
              id="search-idea-input"
              onChange={handleSearch}
            />
            <IconButton className="mr-8" onClick={handleSearch}>
              {' '}
              <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} size="xs" />{' '}
            </IconButton>
          </div>
          <div className="flex gap-0">
            <SelectWithTitle
              onChange={onSortChange}
              containerClassName="my-0 flex-1"
              id="sort-order-filter"
              value={urlOrder}
              options={[
                { value: 'recent', text: t('sort.recent') },
                { value: 'more_comments', text: t('sort.most_commented') },
                { value: 'less_comments', text: t('sort.least_commented') },
                { value: 'more_views', text: t('sort.most_viewed') },
                { value: 'less_views', text: t('sort.least_viewed') }
              ]}
            />
          </div>
        </div>
        <Collapse in={openMap}>
          <div className="my-6">
            <Mapa />
          </div>
        </Collapse>
        {loading && <>...</>}
        {!loading && <SearchList filteredIdeas={filteredIdeas} lifeCycleGroupData={lifeCycleGroupData} />}
      </div>
    </>
  );
}

export default SearchIdea;
