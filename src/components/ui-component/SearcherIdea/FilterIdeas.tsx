/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { Collapse, IconButton } from '@mui/material';
import { api } from '@/utils/api';
import { IdeaType, type Prisma } from '@prisma/client';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ChipFilter from '../ChipFilter';
import FilterStatus from './filters/status';
import { useSession } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';
import { env } from '@/env.mjs';
import { pickColorBasedOnBackground } from '@/utils/color';
import Loader from '../Loader';
type IdeaWhereInput = Prisma.IdeaWhereInput;

type ChildComponentProps = {
  filter: IdeaWhereInput[];
  settings: EdgeConfig;
  contestFilter?: string;
  setFilter: (newFilters: IdeaWhereInput) => void;
};

type FilterState = {
  [languageName: string]: string[];
};

function FilterComponent({ setFilter, settings, contestFilter }: ChildComponentProps) {
  const t = useTranslations('Ideas');

  //settings
  const multilanguage = settings?.features_activation.multilanguage === 'true';
  const showFilterTags = settings.misc.idea_label_filter === 'true';
  const showFilterOthers = settings.misc.other_filter === 'true';
  const cmsDisabled = settings?.cms.innovation_portal_level === 'false';
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';

  const { data: session } = useSession();

  const { data: language, isLoading: loadingLanguage } = multilanguage ? api.language.getAll.useQuery() : { data: null, isLoading: false };

  const { data: categorys, isLoading: loadingCategory } = api.category.getAll.useQuery();

  const { data: location, isLoading: loadingLocation } = api.users.getByIdeas.useQuery();

  const { data: contest, isLoading: loadingContest } = api.contest.getAll.useQuery();

  const { data: tags, isLoading: loadingTags } = api.ideaTags.getAll.useQuery();

  const { data: tagsIdea, isLoading: loadingTagsIdea } = api.tag.getAll.useQuery();

  const dataCountry = location;
  const dataCity = location;

  const uniqueCountrySet = new Set();
  const uniqueCitySet = new Set();

  dataCity?.forEach((array) => {
    array.forEach((item) => {
      const city = item?.details?.cities;
      if (city) {
        if (!uniqueCitySet.has(city.id)) {
          uniqueCitySet.add(city.id);
        }
      }
    });
  });

  const uniqueCity = Array.from(uniqueCitySet)
    .map((countryId) => {
      return dataCity
        ?.map((array) => array.find((item) => item?.details?.cities?.id === countryId))
        .filter(Boolean)
        .map((item) => item?.details?.cities);
    })
    .flat();

  //country

  dataCountry?.forEach((array) => {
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
      return dataCountry
        ?.map((array) => array.find((item) => item?.details?.cities?.Countries?.id === countryId))
        .filter(Boolean)
        .map((item) => item?.details?.cities?.Countries);
    })
    .flat();

  const [activeFilters, setActiveFilters] = useState<FilterState>({});

  const [dateFilter, setDateFilter] = useState({ gte: '', end: '' });

  const [openLanguage, setOpenLanguage] = useState(false);
  const [openType, setOpenType] = useState(false);
  const [openOthers, setOpenOthers] = useState(false);
  const [openCategory, setOpenCategory] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const [openLocation, setOpenLocation] = useState(false);
  const [openContest, setOpenContest] = useState(false);
  const [openTags, setOpenTags] = useState(false);

  const [seeMore, setSeeMore] = useState({
    openLanguage: false,
    openOthers: false,
    openCategory: false,
    openStatus: false,
    openLocation: false,
    openContest: false,
    openTags: false,
    openCity: false
  });

  useMemo(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [openTags, openContest, openLocation, openCategory, openOthers, openStatus, openLanguage]);

  const [filterDate, setFilterDate] = useState([
    { name: t('filters.24h'), value: 1, active: false },
    { name: t('filters.7day'), value: 7, active: false },
    { name: t('filters.30day'), value: 30, active: false }
  ]);

  const filterType = isRepsol
    ? [
        { name: t('filters.idea'), value: IdeaType.IDEA },
        { name: t('filters.positive'), value: IdeaType.POSITIVE },
        { name: t('filters.improvable'), value: IdeaType.IMPROVABLE }
      ]
    : [];

  useEffect(() => {
    let cumulativeFilter: any = { AND: [] };
    if (activeFilters['category'] && activeFilters['category'].length > 0) {
      cumulativeFilter.AND.push({ categoryId: { in: activeFilters['category'] } });
    }
    if (activeFilters['language'] && activeFilters['language'].length > 0) {
      cumulativeFilter.AND.push({ languageId: { in: activeFilters['language'] } });
    }
    if (activeFilters['location'] && activeFilters['location'].length > 0) {
      cumulativeFilter.AND.push({ createdBy: { details: { cities: { countryId: { in: activeFilters['location'] } } } } });
    }
    if (activeFilters['city'] && activeFilters['city'].length > 0) {
      cumulativeFilter.AND.push({ createdBy: { details: { cities: { id: { in: activeFilters['city'] } } } } });
    }
    if (activeFilters['status'] && activeFilters['status'].length > 0) {
      cumulativeFilter.AND.push({ statusId: { in: activeFilters['status'] } });
    }
    if (activeFilters['contest'] && activeFilters['contest'].length > 0) {
      cumulativeFilter.AND.push({ ideaToContest: { some: { contestId: { in: activeFilters['contest'] } } } });
    }
    if (activeFilters['tag'] && activeFilters['tag'].length > 0) {
      cumulativeFilter.AND.push({ tags: { some: { id: { in: activeFilters['tag'] } } } });
    }
    if (activeFilters['tagIdea'] && activeFilters['tagIdea'].length > 0) {
      cumulativeFilter.AND.push({ tagId: { in: activeFilters['tagIdea'] } });
    }
    if (activeFilters['date'] && activeFilters['date'].length > 0) {
      cumulativeFilter.AND.push({ createdAt: { gte: dateFilter.gte, lte: dateFilter.end } });
    }
    if (activeFilters['type'] && activeFilters['type'].length > 0) {
      cumulativeFilter.AND.push({ type: { in: activeFilters['type'] } });
    }
    if (activeFilters['others'] && activeFilters['others'].length > 0) {
      activeFilters['others'].includes('winningIdea') && cumulativeFilter.AND.push({ ideaToContest: { some: { isWinner: true } } });
      activeFilters['others'].includes('featuredIdea') && cumulativeFilter.AND.push({ featured: true });
      activeFilters['others'].includes('participatingIdea') && cumulativeFilter.AND.push({ ideaToContest: { some: {} } });
    }
    setFilter(cumulativeFilter);
  }, [activeFilters]);

  const DeleteFilter = (val: string) => {
    const updatedFilterDate = filterDate.map((filter) => ({
      ...filter,
      active: false
    }));
    handleFilterClick(val, 'date');
    setFilterDate(updatedFilterDate);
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

    handleFilterClick(val.toString(), 'date');

    setDateFilter({ gte: gte, end: lte });
  };

  const handleFilterClick = (ObjectId: string, ObjetName: string) => {
    if (activeFilters[ObjetName]?.includes(ObjectId)) {
      const updatedFilters = {
        ...activeFilters,
        [ObjetName]: activeFilters[ObjetName]!.filter((id) => id !== ObjectId)
      };
      setActiveFilters(updatedFilters);
    } else {
      const updatedFilters = {
        ...activeFilters,
        [ObjetName]: [...(activeFilters[ObjetName] || []), ObjectId]
      };
      setActiveFilters(updatedFilters);
    }
  };

  useEffect(() => {
    if (contestFilter) {
      handleFilterClick(contestFilter, 'contest');
    }
  }, [contestFilter]);

  if (loadingLanguage || loadingCategory || loadingTagsIdea || loadingLocation || loadingContest || loadingTags) {
    return <Loader />;
  }
  //138 55

  return (
    <div>
      <div
        className={`${cmsDisabled ? 'max-sm:mt-[-43px] sm:mt-[-145px]' : 'max-sm:mt-[-43px] sm:mt-[-68px]'} w-full`}
        style={{ color: pickColorBasedOnBackground(env.NEXT_PUBLIC_HEADER_COLOR ?? '#FFFFFF') }}
      >
        <div className={`inset-x-0 ${cmsDisabled ? 'z-50' : 'z-10'} sm:fixed md:fixed`}>
          <div
            className={`relative flex flex-wrap text-xs sm:justify-center ${
              cmsDisabled ? '' : 'p-2 py-4 sm:bg-neutral-200'
            } max-sm:py-4 lg:mt-0 lg:gap-3 `}
          >
            {isRepsol ? (
              <>
                <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenType(!openType)}>
                  {t('filters.type')}
                  {openType ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
                </div>
              </>
            ) : (
              <>
                {multilanguage && (
                  <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenLanguage(!openLanguage)}>
                    {t('filters.language')}
                    {openLanguage ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
                  </div>
                )}
              </>
            )}
            <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenCategory(!openCategory)}>
              {t('filters.Category')}
              {openCategory ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
            </div>
            {session && (
              <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenStatus(!openStatus)}>
                {t('filters.status')}
                {openStatus ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
              </div>
            )}
            <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenLocation(!openLocation)}>
              {t('filters.location')}
              {openLocation ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
            </div>
            <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenContest(!openContest)}>
              {t('filters.contest')}
              {openContest ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
            </div>
            {showFilterTags && (
              <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenTags(!openTags)}>
                {t('filters.tags')}
                {openTags ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
              </div>
            )}
            {showFilterOthers && (
              <div className="hover: flex hover:cursor-pointer hover:text-secondary" onClick={() => setOpenOthers(!openOthers)}>
                {t('filters.others')}
                {openOthers ? <ArrowDropUpIcon style={{ marginTop: '-2px' }} /> : <ArrowDropDownIcon style={{ marginTop: '-2px' }} />}
              </div>
            )}
          </div>
        </div>
        <div className="p-0.5">
          <Collapse in={openLanguage} timeout="auto" className={`bg-neutral-200 ${cmsDisabled ? 'sm:mt-6' : 'sm:mt-12'}`}>
            <div className="flex flex-wrap justify-center p-2">
              {language?.slice(0, seeMore.openLanguage ? 10000 : 15).map((item, index) => (
                <div key={index} className="my-2 mr-2">
                  <ChipFilter
                    active={activeFilters['language']?.includes(item.id) ?? false}
                    label={item.name}
                    onDelete={() => handleFilterClick(item.id, 'language')}
                    onClick={() => handleFilterClick(item.id, 'language')}
                  />
                </div>
              ))}
            </div>
            {language && language?.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openLanguage: !seeMore.openLanguage })}>
                  {seeMore.openLanguage ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openLanguage ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openCategory} timeout="auto" className="bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {categorys?.slice(0, seeMore.openCategory ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['category']?.includes(item.id) ?? false}
                    label={item.name}
                    onDelete={() => handleFilterClick(item.id, 'category')}
                    onClick={() => handleFilterClick(item.id, 'category')}
                  />
                </div>
              ))}
            </div>
            {categorys && categorys?.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openCategory: !seeMore.openCategory })}>
                  {seeMore.openCategory ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openCategory ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openStatus} timeout="auto" className="bg-neutral-200">
            {session && (
              <FilterStatus seeMore={seeMore} setSeeMore={setSeeMore} handleFilterClick={handleFilterClick} activeFilters={activeFilters} />
            )}
          </Collapse>
          <Collapse in={openLocation} timeout="auto" className="bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {uniqueCountries?.slice(0, seeMore.openLocation ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['location']?.includes(item!.id) ?? false}
                    label={item!.name}
                    onDelete={() => handleFilterClick(item!.id, 'location')}
                    onClick={() => handleFilterClick(item!.id, 'location')}
                  />
                </div>
              ))}
            </div>
            {uniqueCountries.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openLocation: !seeMore.openLocation })}>
                  {seeMore.openLocation ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openLocation ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openLocation} timeout="auto" className="bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {uniqueCity?.slice(0, seeMore.openCity ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['city']?.includes(item!.id) ?? false}
                    label={item!.name}
                    onDelete={() => handleFilterClick(item!.id, 'city')}
                    onClick={() => handleFilterClick(item!.id, 'city')}
                  />
                </div>
              ))}
            </div>
            {uniqueCity.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openCity: !seeMore.openCity })}>
                  {seeMore.openCity ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openCity ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openContest} timeout="auto" className=" bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {contest?.slice(0, seeMore.openContest ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['contest']?.includes(item.id) ?? false}
                    onDelete={() => handleFilterClick(item.id, 'contest')}
                    label={item.contestInfo[0]?.title ?? ''}
                    onClick={() => handleFilterClick(item.id, 'contest')}
                  />
                </div>
              ))}
            </div>
            {contest && contest?.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openContest: !seeMore.openContest })}>
                  {seeMore.openContest ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openContest ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openTags} timeout="auto" className="  bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {tags?.slice(0, seeMore.openTags ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['tag']?.includes(item.id) ?? false}
                    label={item.name}
                    onDelete={() => handleFilterClick(item.id, 'tag')}
                    onClick={() => handleFilterClick(item.id, 'tag')}
                  />
                </div>
              ))}
            </div>
            {tags && tags?.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openTags: !seeMore.openTags })}>
                  {seeMore.openTags ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openTags ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openOthers} timeout="auto" className="  bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {filterDate.map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={item.active}
                    label={item.name}
                    onDelete={() => DeleteFilter(item.value.toString())}
                    onClick={() => OnchangeFilterDate(item.value)}
                  />
                </div>
              ))}
              {tagsIdea?.map((key) => (
                <div key={key.id} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['tagIdea']?.includes(key.id) ?? false}
                    label={key.name}
                    onDelete={() => handleFilterClick(key.id, 'tagIdea')}
                    onClick={() => handleFilterClick(key.id, 'tagIdea')}
                  />
                </div>
              ))}
            </div>
          </Collapse>
          <Collapse in={openType} timeout="auto" className="bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4 ">
              {filterType.map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['type']?.includes(item.value) ?? false}
                    label={item.name}
                    onDelete={() => handleFilterClick(item.value, 'type')}
                    onClick={() => handleFilterClick(item.value, 'type')}
                  />
                </div>
              ))}
            </div>
          </Collapse>
        </div>
      </div>
    </div>
  );
}

export default FilterComponent;
