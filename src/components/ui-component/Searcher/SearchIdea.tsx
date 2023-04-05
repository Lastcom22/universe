import React, { useState, useMemo, useRef, BaseSyntheticEvent, ChangeEventHandler, useEffect } from 'react';
import Scroll from './SearchScroll';
import SearchList from './SearchList';
import { IdeaView } from '../Idea';
import { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup, type IdeaWhereInput, type IdeaOrderByWithRelationInput } from '@prisma/client';
import { IconButton } from '@mui/material';
// import type { SearchIcon } from '@mui/icons-material/Search';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import InputText from '../InputText';
import Select from '../Select';

type IdeaProps = {
  createdBy: User;
  category: IdeaCategory;
  status: LifeCycle;
  comments: prismaComment[];
  userInteractions: IdeaToUser[];
} & Idea;

type LifeCycleProps = {
  lifeCycle: LifeCycle[];
} & LifeCycleGroup;

interface Props {
  loading: boolean;
  details: IdeaProps[] | undefined;
  lifeCycleGroupData: LifeCycleProps[] | undefined;
  appliedFilters: IdeaWhereInput[],
  handleFilterChange: (newFilters: IdeaWhereInput) => void;
  handleSortChange: (newSort: IdeaOrderByWithRelationInput) => void;
}

const ASC = "asc";
const DESC = "desc";

function ideaContainsText(text: string) {
  const lowerText = text.toLowerCase();

  return (idea: Idea) => {
    return idea.title.toLowerCase().includes(lowerText) || idea.description.toLowerCase().includes(lowerText);
  };
}

type OrderBy = {
  field: (idea: Idea) => any;
  fieldName: string;
  direction: "asc" | "desc";
};

type Filter = {
  
}

function sortIdeas(order: OrderBy) {
  return (ideaA: Idea, ideaB: Idea) => {
    const fieldA = order.field(ideaA);
    const fieldB = order.field(ideaB);

    return fieldA < fieldB ? -1 * (order.direction === "asc" ? 1 : -1) : fieldA > fieldB ? 1 * (order.direction === "asc" ? 1 : -1)  : 0;
  };
}

const AVAILABLE_FILTER_FIELDS = ["statusId"]
const getFilteringFieldsFromApplied = (appliedFilters: IdeaWhereInput[]) => {
  const fields = appliedFilters.reduce((acc, filter) => {
    const filterName = Object.keys(filter)[0] ?? ''
    if (AVAILABLE_FILTER_FIELDS.includes(filterName)) {
      return {...acc, statusId: filter[filterName]}
    } 
    return acc
  }, {})
  return fields
}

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
  const [filteringFields, setFilteringFields] = useState<{[field:string]: string}>(getFilteringFieldsFromApplied(appliedFilters));
  const [order, setOrder] = useState<OrderBy>(orderOptions[urlOrder]!);



  const filteredIdeas = useMemo(() => details?.filter(ideaContainsText(searchField)).sort(sortIdeas(order)), [details, order, searchField]);

  const onSortChange = (value: string) => {
    if (orderOptions.hasOwnProperty(value)) {
      router.query.order = value;
      router.push(router);
    
      const orderOpt = orderOptions[value]!
      handleSortChange({[orderOpt.fieldName]: orderOpt.direction ?? "asc"})
      setOrder(orderOptions[value]!);
    }
  };

  const onFilterChange = (field: string) => (filterItemId: string) => {
    const newFilteringFields = Object.keys(filteringFields)
    .reduce((acc, f) => {
      return {...acc, [f]: (f === field) ?filterItemId:filteringFields[f]}
    }, {})
    setFilteringFields(newFilteringFields)

    setFilters((old) => {
      const newFilters = old.reduce((acc, filter) => {
        if (filter.hasOwnProperty(field)) {
          return acc
        } 
        return [...acc, filter]
      }, [])
      return [...newFilters, {[field]: filterItemId}]
    })    
  }

  const handleSearch = () => {
    if (!textSearchInputRef.current) {
      return;
    }
    const value = textSearchInputRef.current.value;

    if (value.length) {
      router.query.search = value;
      router.push(router);
  
      setSearchField(value);
      setFilters((old) => {
        const newFilters = old.reduce((acc, filter) => {
          if (filter.hasOwnProperty("OR") && 
              filter.OR.length === 2 && 
              filter.OR[0].hasOwnProperty("title") && 
              filter.OR[1].hasOwnProperty("description")
            ) {
            return acc
          }
          return [...acc, filter]
        }, [])
        return [...newFilters, {OR: [{title: {contains: value}}, {description: {contains:value}}]}]
      })
    } else {
      const {pathname, query } = router
      const params = {...query}
      delete params.search
      router.push(params)
  
      setSearchField(value);
      setFilters((old) => {
        const newFilters = old.reduce((acc, filter) => {
          if (filter.hasOwnProperty("OR") && 
              filter.OR.length === 2 && 
              filter.OR[0].hasOwnProperty("title") && 
              filter.OR[1].hasOwnProperty("description")
            ) {
            return acc
          }
          return [...acc, filter]
        }, [])
        return newFilters
      })
    }

    
  };

  useEffect(() => {
    handleFilterChange({AND: filters.filter((item) => Array.isArray(item) ? item.length : true)})
  }, [filters])

  interface OptionsProps{
    value: string,
    text: string
  }
  const lifeCycles:OptionsProps[] = lifeCycleGroupData?.reduce((acc, item) => {
    return [...acc, ...item.lifeCycle.map((lc) => ({value: lc.id, text:lc.name}))]
  }, [] as OptionsProps[]) ?? []
                

  
  return (
    <>
      <div>
        <div className="mb-8 grid grid-cols-3">
        <Select
              onChange={onFilterChange("statusId")}
              className="my-0 p-3"
              containerClassName="my-0 flex-1"
              id="filter-status"
              options={lifeCycles}
              defaultValue={filteringFields?.statusId ?? lifeCycles.length > 0 ? lifeCycles[0]?.value : undefined}
            />
        </div>
        <div className="mb-8 grid grid-cols-3">
          <h1 className="my-8 mt-10 flex gap-0">{t('description')}</h1>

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
              <FontAwesomeIcon icon={faMagnifyingGlass} size="xs" />{' '}
            </IconButton>
          </div>
          <div className="flex gap-0">
            <Select
              onChange={onSortChange}
              className="my-0 p-3"
              containerClassName="my-0 flex-1"
              id="sort-order-filter"
              defaultValue={urlOrder}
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
        {loading && <>...</>}
        {!loading && <SearchList filteredIdeas={filteredIdeas} lifeCycleGroupData={lifeCycleGroupData} />}
      </div>
    </>
  );
}

export default SearchIdea;
