import { type RefObject } from 'react';
import InputText from '../InputText';
import { useTranslations } from 'next-intl';
import { IconButton } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import SelectWithTitle from '../SelectWithTitle';

type props = {
  cmsDisabled: boolean;
  textSearchInputRef: RefObject<HTMLInputElement>;
  urlSearch: string;
  handleSearch: () => void;
  onSortChange: (value: string) => void;
  urlOrder: string;
};

const SearchUsers = ({ cmsDisabled, handleSearch, onSortChange, textSearchInputRef, urlOrder, urlSearch }: props) => {
  const t = useTranslations('ListUser.SearchUsers');

  return (
    <div className={`flex justify-between flex-col sm:flex-row ${cmsDisabled ? 'sm:-mt-14' : 'sm:mt-16'} mb-8`}>
      <div className='mb-4 sm:mb-0'>
        <h1>{t('users')}</h1>
      </div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center">
        <div className='flex items-center'>
          <InputText
            ref={textSearchInputRef}
            className="h-10 p-3 mb-4 sm:mb-0"
            containerClassName="flex-1"
            type="search"
            placeholder="Search User"
            defaultValue={urlSearch}
            id="search-user-input"
            onChange={handleSearch}
          />
          <IconButton className="mr-8" onClick={handleSearch}>
            <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} size="xs" />
          </IconButton>
        </div>

        <SelectWithTitle
          className="h-10 mt-1.5 bg-white"
          onChange={onSortChange}
          containerClassName="flex-1"
          id="sort-order-filter"
          value={urlOrder}
          options={[
            { value: 'createdAt', text: t('sort.createdAt') },
            { value: 'withIdeas', text: t('sort.withIdeas') },
            { value: 'moreKarma', text: t('sort.moreKarma') },
            { value: 'byName', text: t('sort.byName') }
          ]}
        />
      </div>
    </div>

  );
};

export default SearchUsers;
