import React, { useState, BaseSyntheticEvent } from 'react';
import Scroll from './SearchScroll';
import SearchList from './SearchList';
import { IdeaView } from '../Idea';
import { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup } from '@prisma/client';
import { IconButton } from '@mui/material';
// import type { SearchIcon } from '@mui/icons-material/Search';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';


function SearchIdea({ details, lifeCycleGroupData }: {
  details: ((Idea & {
    createdBy: User;
    category: IdeaCategory;
    status: LifeCycle;
    comments: prismaComment[];
    userInteractions: IdeaToUser[];
  })[] | undefined),
  lifeCycleGroupData: (LifeCycleGroup & {
    lifeCycle: LifeCycle[];
  })[] | undefined
}) {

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

  const handleSearch = () => {
    setSearchField((document.getElementById("searcher-input-id") as HTMLInputElement).value);
  };

  function searchList() {
    return (
      <SearchList filteredIdeas={filteredIdeas} lifeCycleGroupData={lifeCycleGroupData} />

    );
  }

  return (
    <>
      <div>
        <div className='grid grid-cols-2 m-8 ml-2'>
          <h1 className="my-8">{t('description')}</h1>

          <div className="my-8">
            <input
              className="p-3"
              type="search"
              id="searcher-input-id"
              placeholder="Search Idea"
              onChange={handleSearch}
            />
            <IconButton className='mx-8' onClick={handleSearch} > <FontAwesomeIcon icon={faMagnifyingGlass} size="xs" /> </IconButton>
          </div>
        </div>
        {searchList()}
      </div>
    </>
  );
}

export default SearchIdea;