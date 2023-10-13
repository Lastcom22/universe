/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Collapse, Chip } from '@mui/material';
import { api } from '@/utils/api';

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

type ChildComponentProps = {
  filter: filterDate;
  setFilter: React.Dispatch<React.SetStateAction<filterDate>>; 
};

type FilterState = {
    [languageName: string]: string[];
  };

function FilterComponent({filter,  setFilter }: ChildComponentProps) {
    const t = useTranslations('Ideas');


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
        if (!uniqueCountrySet.has(country.id)) {
          uniqueCountrySet.add(country.id);
        }
      }
    });
  });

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

  if (loadingLanguage || loadingCategory || loadingStatus || loadingLocation || loadingContest || loadingTags) {
    return <div>Cargando...</div>;
  }

    
      return (
        <div>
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
        </div>
      );
    }
    
export default FilterComponent;
