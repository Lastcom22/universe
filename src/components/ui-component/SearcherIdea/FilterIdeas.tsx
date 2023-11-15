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
import { type Prisma } from '@prisma/client';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ChipFilter from '../ChipFilter';
type IdeaWhereInput = Prisma.IdeaWhereInput;

type ChildComponentProps = {
  filter: IdeaWhereInput[];
  setFilter: (newFilters: IdeaWhereInput) => void;
};

type FilterState = {
  [languageName: string]: string[];
};

function FilterComponent({ filter, setFilter }: ChildComponentProps) {
  const t = useTranslations('Ideas');

  const { data: language, isLoading: loadingLanguage } = api.language.getAll.useQuery();

  const { data: categorys, isLoading: loadingCategory } = api.category.getAll.useQuery();

  const { data: status, isLoading: loadingStatus } = api.lifeCycle.getAll.useQuery();

  const { data: location, isLoading: loadingLocation } = api.users.getByIdeas.useQuery();

  const { data: contest, isLoading: loadingContest } = api.contest.getAll.useQuery();

  const { data: tags, isLoading: loadingTags } = api.ideaTags.getAll.useQuery();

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

  const [filterOptions, setFilterOptions] = useState<{ [key: string]: boolean }>({
    featuredIdea: false,
    winningIdea: false,
    participatingIdea: false
  });

  const [filterDate, setFilterDate] = useState([
    { name: t('filters.24h'), value: 1, active: false },
    { name: t('filters.7day'), value: 7, active: false },
    { name: t('filters.30day'), value: 30, active: false }
  ]);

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
    if (activeFilters['date'] && activeFilters['date'].length > 0) {
      cumulativeFilter.AND.push({ createdAt: { gte: dateFilter.gte, lte: dateFilter.end } });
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

  const handleFilterClickOthors = (key: string) => {
    setFilterOptions((prevOptions) => ({
      ...prevOptions,
      [key]: !prevOptions[key]
    }));

    handleFilterClick(key, 'others');
  };

  if (loadingLanguage || loadingCategory || loadingStatus || loadingLocation || loadingContest || loadingTags) {
    return <div>Cargando...</div>;
  }

  return (
    <div>
      <div className="mt-[-55px] w-full">
        <div className="fixed inset-x-0 z-10">
          <div className="relative mt-8 flex flex-wrap p-2 py-4 text-xs sm:justify-center sm:bg-neutral-200 lg:mt-0 lg:gap-3">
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
        <div className="mx-[-15px] p-0.5 lg:mx-[-55px]">
          <Collapse in={openLanguage} timeout="auto" className="w-cursor-pointer mt-24 lg:mt-12">
            <div className="flex flex-wrap justify-center p-2 pt-5 bg-neutral-200 mt-2 w-1/4 mx-auto ">
              {language?.slice(0, seeMore.openLanguage ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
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
          <Collapse in={openCategory} timeout="auto" className="cursor-pointer bg-neutral-200 mt-2 w-1/4 mx-auto">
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
          <Collapse in={openStatus} timeout="auto" className="cursor-pointer bg-neutral-200 mt-2 w-1/4 mx-auto">
            <div className="flex flex-wrap justify-center p-4 ">
              {status?.slice(0, seeMore.openStatus ? 10000 : 15).map((item, index) => (
                <div key={index} className="mb-2 mr-2">
                  <ChipFilter
                    active={activeFilters['status']?.includes(item.id) ?? false}
                    label={item.name}
                    onDelete={() => handleFilterClick(item.id, 'status')}
                    onClick={() => handleFilterClick(item.id, 'status')}
                  />
                </div>
              ))}
            </div>
            {status && status?.length > 15 && (
              <div className="flex items-center justify-end">
                <IconButton onClick={() => setSeeMore({ ...seeMore, openStatus: !seeMore.openStatus })}>
                  {seeMore.openStatus ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
                </IconButton>
                <h5>{seeMore.openStatus ? t('filters.seeLess') : t('filters.seeMore')}</h5>
              </div>
            )}
          </Collapse>
          <Collapse in={openLocation} timeout="auto" className="cursor-pointer  bg-neutral-200">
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
          <Collapse in={openLocation} timeout="auto" className="cursor-pointer w-1/4 mx-auto mt-2 bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4">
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
          <Collapse in={openContest} timeout="auto" className="cursor-pointer w-1/4 mx-auto mt-2 bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4">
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
          <Collapse in={openTags} timeout="auto" className="cursor-pointer w-1/4 mx-auto mt-2 bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4">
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
          <Collapse in={openOthers} timeout="auto" className="cursor-pointer w-1/4 mx-auto mt-2 bg-neutral-200">
            <div className="flex flex-wrap justify-center p-4">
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
              {Object.keys(filterOptions).map((key) => (
                <div key={key} className="mb-2 mr-2">
                  <ChipFilter
                    active={filterOptions[key] ?? false}
                    label={t(`filters.${key}`)}
                    onDelete={() => handleFilterClickOthors(key)}
                    onClick={() => handleFilterClickOthors(key)}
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
