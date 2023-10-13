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
import { Collapse } from '@mui/material';

import InputText from '@/components/ui-component/InputText';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import Mapa from './IdeasMap';
import Button from '../Button';
import FilterComponent from './FilterIdeas';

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


  const [filter, setFilter] = useState<filterDate>({
    createdByIdea: {},
    createdAt: {}
  });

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
    <FilterComponent filter={filter} setFilter={setFilter} />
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
