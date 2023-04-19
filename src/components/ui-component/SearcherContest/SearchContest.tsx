/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import SearchList from './SearchList';
import type { Idea, IdeaCategory, User, IdeaToUser, LifeCycle, Comment as prismaComment, LifeCycleGroup, Prisma, Contest } from '@prisma/client';
import { IconButton } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import InputText from '@/components/ui-component/InputText';
import Select from '../Select';

type ContestWhereInput = Prisma.ContestWhereInput

interface Props {
  loading: boolean;
  details: Contest[] | undefined;
  appliedFilters: ContestWhereInput[],
  handleFilterChange: (newFilters: ContestWhereInput) => void;
}

function SearchContest({ loading, details, handleFilterChange, appliedFilters }: Props) {
  const t = useTranslations('Ideas');  
  const filteredContests = useMemo(() => details?.filter(() => true), [details]);

  
  return (
    <>
      <div>
        
        {loading && <>...</>}
        {!loading && <SearchList filteredContests={filteredContests}/>}
      </div>
    </>
  );
}

export default SearchContest;
