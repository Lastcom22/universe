import React, { useState, useMemo, useRef, BaseSyntheticEvent, ChangeEventHandler } from 'react';
import Scroll from './SearchScroll';
import SearchList from './SearchList';
import { IdeaView } from '../Idea';
import { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup } from '@prisma/client';
import { IconButton } from '@mui/material';
// import type { SearchIcon } from '@mui/icons-material/Search';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';

import InputText from '../InputText';
import Select from '../Select';

type IdeaProps = {
  createdBy: User;
  category: IdeaCategory;
  status: LifeCycle;
  comments: prismaComment[];
  userInteractions: IdeaToUser[];
} & Idea

type LifeCycleProps = {
  lifeCycle: LifeCycle[]
} & LifeCycleGroup
interface Props {
  details: IdeaProps[] | undefined,
  lifeCycleGroupData: LifeCycleProps[] | undefined
}

const ASC = 1
const DESC = -1

function ideaContainsText(text:string) {
  const lowerText = text.toLowerCase()

  return (idea: Idea) => {
    return (
      idea
        .title
        .toLowerCase()
        .includes(lowerText) ||
      idea
        .description
        .toLowerCase()
        .includes(lowerText)
    );
  }
}
type OrderBy = {
  field: (idea: Idea) => any,
  direction: 1 | -1
}

function sortIdeas(order: OrderBy) {
  return (ideaA: Idea, ideaB: Idea) => {
    const fieldA = order.field(ideaA)
    const fieldB = order.field(ideaB)

    return fieldA < fieldB ? (-1 * order.direction) : 
            (fieldA > fieldB ? (1 * order.direction) : 
                              0
        ) 
  }
}

function SearchIdea({ details, lifeCycleGroupData }: Props) {
  const t = useTranslations('Ideas');
  const textSearchInputRef = useRef<HTMLInputElement>(null)
  const [searchField, setSearchField] = useState("");
  const [order, setOrder] = useState<OrderBy>({field: (idea:Idea) => idea.title, direction: ASC}) 
  
  const filteredIdeas = useMemo(() => 
      details?.filter(ideaContainsText(searchField))
              .sort(sortIdeas(order)
    ), [details, order, searchField]);
 
  const orderedIdeasByRecent = () => { 
    setOrder({field: (idea: Idea) => idea.createdAt, direction: ASC})
  }
  const orderedIdeasByComment = (increasing: boolean) => {
    setOrder({field: (idea:Idea) => idea.totalComments, direction: increasing ? ASC : DESC})
  }
  const orderedIdeasByViews = (increasing: boolean) => {
    setOrder({field: (idea:Idea) => idea.totalViews, direction: increasing ? ASC : DESC})
  }
  
  const orderOptions: {[option: string]: () => void} = {
    more_comments: () => orderedIdeasByComment(true),
    less_comments: () => orderedIdeasByComment(false),
    more_views: () => orderedIdeasByViews(true),
    less_views: () => orderedIdeasByViews(false),
    recent: () => orderedIdeasByRecent()
  }
  const handleSortChange = (value: string) => {
    if (orderOptions.hasOwnProperty(value)) {
      orderOptions[value]!() 
    }
  };

  const handleFilter = () => {
    if (!textSearchInputRef.current) {
      return;
    }
    const value = textSearchInputRef.current.value
    setSearchField(value);
  };

  return (
    <>
      <div>
        <div className='grid grid-cols-3 ml-2 mb-8'>
          <h1 className="my-8 mt-10 flex gap-0">
            {t('description')}
          </h1>

          <div className="flex gap-0">
            <InputText         
              ref={textSearchInputRef}
              className="p-3 my-0"
              containerClassName='my-0 flex-1'
              type="search"
              placeholder="Search Idea"
              id="search-idea-input"
              onChange={handleFilter}
            />
            <IconButton className='mr-8' onClick={handleFilter}> <FontAwesomeIcon icon={faMagnifyingGlass} size="xs" /> </IconButton>
          </div>
          <div className="flex gap-0">
            <Select 
              onChange={handleSortChange}
              className="p-3 my-0"
              containerClassName='my-0 flex-1'
              id="sort-order-filter"
              options={[
                {value:"recent", text:t("sort.recent")}, 
                {value:"more_comments", text:t("sort.most_commented")}, 
                {value:"less_comments", text:t("sort.least_commented")},
                {value:"more_views", text:t("sort.most_viewed")}, 
                {value:"less_views", text:t("sort.least_viewed")}
              ]}
            />
            
          </div>
        </div>
        <SearchList filteredIdeas={filteredIdeas} lifeCycleGroupData={lifeCycleGroupData} />
      </div>
    </>
  );
}

export default SearchIdea;