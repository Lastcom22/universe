import { useTranslations } from 'next-intl';
import ChipFilter from '../../ChipFilter';
import { IconButton } from '@mui/material';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { type LifeCycle } from '@prisma/client';

type SeeMore = {
  openLanguage: boolean;
  openOthers: boolean;
  openCategory: boolean;
  openStatus: boolean;
  openLocation: boolean;
  openContest: boolean;
  openTags: boolean;
  openCity: boolean;
};

type FilterState = {
  [languageName: string]: string[];
};

type props = {
  seeMore: SeeMore;
  setSeeMore: React.Dispatch<React.SetStateAction<SeeMore>>;
  handleFilterClick: (ObjectId: string, ObjetName: string) => void;
  activeFilters: FilterState;
  lifeCycles?: LifeCycle[];
};

const FilterStatus = ({ seeMore, setSeeMore, handleFilterClick, activeFilters, lifeCycles }: props) => {
  const t = useTranslations('Ideas');

  return (
    <>
      <div className="flex flex-wrap justify-center p-4 ">
        {lifeCycles?.slice(0, seeMore.openStatus ? 10000 : 15).map((item, index) => (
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
      {lifeCycles && lifeCycles?.length > 15 && (
        <div className="flex items-center justify-end">
          <IconButton onClick={() => setSeeMore({ ...seeMore, openStatus: !seeMore.openStatus })}>
            {seeMore.openStatus ? <ArrowUpwardIcon sx={{ fontSize: 20 }} /> : <ArrowDownwardIcon sx={{ fontSize: 20 }} />}
          </IconButton>
          <h5>{seeMore.openStatus ? t('filters.seeLess') : t('filters.seeMore')}</h5>
        </div>
      )}
    </>
  );
};

export default FilterStatus;
