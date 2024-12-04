import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Collapse } from '@mui/material';

import { env } from '@/env.mjs';
import { pickColorBasedOnBackground } from '@/utils/color';
import ChipFilter from '@/components/ui-component/ChipFilter';
import type { Category, Contest, ContestToLanguage, LifeCycle } from '@prisma/client';
import { type EdgeConfig } from '@/types/edge_config';
import { type IFiltersExpertArea } from './expertArea';

import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';

type OptionsFiltersProps = {
  data: {
    status?: LifeCycle[];
    contests?: (Contest & { contestInfo: ContestToLanguage[] })[];
    categories?: Category[];
  };
  setFilters: React.Dispatch<React.SetStateAction<IFiltersExpertArea>>;
  filters: IFiltersExpertArea;
  setting: EdgeConfig
};

const FiltersExpertArea = ({ data, setting, filters, setFilters }: OptionsFiltersProps) => {
  const t = useTranslations('Ideas');

  const [openState, setOpenState] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);
  const [openContest, setOpenContest] = useState(false);

  const handleFilterChange = (type: keyof IFiltersExpertArea, id: string) => {
    setFilters((prevFilters) => {
      const currentValues = prevFilters[type] || [];
      return {
        ...prevFilters,
        [type]: currentValues.includes(id) ? currentValues.filter((value) => value !== id) : [...currentValues, id]
      };
    });
  };

  const handleDeleteFilter = (type: keyof IFiltersExpertArea, id: string) => {
    setFilters((prevFilters) => {
      const currentValues = prevFilters[type] || [];
      return {
        ...prevFilters,
        [type]: currentValues.filter((value) => value !== id)
      };
    });
  };

  const { categories, contests, status } = data;

  //settings
  const cmsDisabled = setting.cms.innovation_portal_level === 'false';

  return (
    <div
      className={`inset-x-0 ${cmsDisabled ? 'z-50' : 'z-10'} w-full sm:ideation-top sm:fixed ${
        cmsDisabled ? '-mt-10' : 'max-sm:-mt-10 sm:mt-14 sm:bg-neutral-200'
      }`}
      style={{ color: pickColorBasedOnBackground(env.NEXT_PUBLIC_HEADER_COLOR ?? '#FFFFFF') }}
    >
      <div className="w-10/12 p-2">
        <div className={`flex justify-center items-center ${cmsDisabled ? '' : 'border-t border-white pt-3'}  text-center text-sm`}>
          <button className="mx-4 flex text-xs hover:text-secondary" onClick={() => setOpenState(!openState)}>
            {t('filters.status')}
            {openState ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </button>
          <button className="mx-4 flex text-xs hover:text-secondary" onClick={() => setOpenCategory(!openCategory)}>
            {t('filters.Category')}
            {openCategory ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </button>
          <button className="mx-4 flex text-xs hover:text-secondary" onClick={() => setOpenContest(!openContest)}>
            {t('filters.contest')}
            {openContest ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
          </button>
        </div>
      </div>
      <Collapse in={openState} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-9px]">
        <div className="flex flex-wrap justify-center p-4 ">
          {status?.map((item) => (
            <div key={item.id} className="mb-2 mr-2">
              <ChipFilter
                active={filters.status?.includes(item.id) ?? false}
                label={item.name}
                onDelete={() => handleDeleteFilter('status', item.id)}
                onClick={() => handleFilterChange('status', item.id)}
              />
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openCategory} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-5px]">
        <div className="flex flex-wrap justify-center p-4 ">
          {categories?.map((item) => (
            <div key={item.id} className="mb-2 mr-2">
              <ChipFilter
                active={filters.categories?.includes(item.id) ?? false}
                label={item.name}
                onDelete={() => handleDeleteFilter('categories', item.id)}
                onClick={() => handleFilterChange('categories', item.id)}
              />
            </div>
          ))}
        </div>
      </Collapse>
      <Collapse in={openContest} timeout="auto" className="rounded-lg bg-neutral-200 px-4 py-1 lg:mt-[-5px]">
        <div className="flex flex-wrap justify-center p-4 ">
          {contests?.map((item) => (
            <div key={item.id} className="mb-2 mr-2">
              <ChipFilter
                active={filters.contests?.includes(item.id) ?? false}
                label={item.contestInfo[0]?.title ?? ''}
                onDelete={() => handleDeleteFilter('contests', item.id)}
                onClick={() => handleFilterChange('contests', item.id)}
              />
            </div>
          ))}
        </div>
      </Collapse>
    </div>
  );
};

export default FiltersExpertArea;
