import React, { useState, BaseSyntheticEvent, ChangeEventHandler } from 'react';
import Scroll from './SearchScroll';
import SearchList from './SearchList';
import { IdeaView } from '../Idea';
import { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup } from '@prisma/client';
import { IconButton } from '@mui/material';
// import type { SearchIcon } from '@mui/icons-material/Search';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';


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

function SearchIdea({ details, lifeCycleGroupData }: Props) {

  const t = useTranslations('Ideas');
  const [searchField, setSearchField] = useState("");

  const filteredIdeas = details?.filter(
    idea => {
      return (
        idea
          .title
          .toLowerCase()
          .includes(searchField.toLowerCase()) ||
        idea
          .description
          .toLowerCase()
          .includes(searchField.toLowerCase())
      );
    }
  );

  const orderedIdeasByRecent = () => { return filteredIdeas?.sort((ideaA, ideaB) => { return ideaA.title < ideaB.title ? -1 : (ideaA.title > ideaB.title ? 1 : 0) }); }
  const orderedIdeasByComment = (increasing: boolean) => {
    const order = increasing ? 1 : -1
    return filteredIdeas?.sort((ideaA, ideaB) => { return ideaA.description < ideaB.description ? -order : (ideaA.description > ideaB.description ? order : 0) });
  }


  const handleSearch = (e: BaseSyntheticEvent) => {
    const value = e.target.value
    switch (value) {
      case "more_comments":
        orderedIdeasByComment(true);
        break;
      case "less_comments":
        orderedIdeasByComment(false);
        break;
      case "recent":
        orderedIdeasByRecent();
        break;
    }
  };

  const handleFilter = () => {
    setSearchField((document.getElementById("cuantity-filter") as HTMLInputElement).value);
  };

  function searchList() {
    return (
      <SearchList filteredIdeas={filteredIdeas} lifeCycleGroupData={lifeCycleGroupData} />

    );
  }

  return (
    <>
      <div>
        <div className='grid grid-cols-3 m-8 ml-2'>
          <h1 className="my-8">{t('description')}</h1>

          <div className="my-8">
            <input
              className="p-3"
              type="search"
              id="searcher-input-id"
              placeholder="Search Idea"
              onChange={handleFilter}
            />
            <IconButton className='mx-8' onClick={handleSearch} > <FontAwesomeIcon icon={faMagnifyingGlass} size="xs" /> </IconButton>
          </div>
          <div className='mt-10'>
            <select onChange={handleSearch} name="" id="cuantity-filter">
              <option value="recent">Ordenar por mas reciente</option>
              <option value="more_comments">Ordenar por mas comentada</option>
              <option value="less_comments">Ordenar por menos comentada</option>
              {/* <option value="more_votes">Ordenar por mas votada</option>
              <option value="less_votes">Ordenar por menos votada</option> */}
            </select>
          </div>
        </div>
        {searchList()}
      </div>
    </>
  );
}

export default SearchIdea;