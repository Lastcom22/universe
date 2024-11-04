/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import ViewContest from './ReportsInnovation/ViewContest';
import ViewBags from './ReportsInnovation/ViewBags';
import ViewCategory from './ReportsInnovation/ViewCategory';
import ViewOthers from './ReportsInnovation/ViewOther';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import ViewRoom from './ReportsInnovation/ViewRoom';
import FlashMessage from '@/utils/flash-messages/messages';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { type PropsAnalytic } from '../GeneralView/GeneralView';
import { CircularProgress } from '@mui/material';

type Option = {
  category: string;
  label: string;
  id: string;
  type: string;
};

const ActivityInnovation = ({ dateStart, dateEnd, rawDateStar, rawDateEnd, getLanguageId }: PropsAnalytic & WithLanguageProps) => {
  const t = useTranslations('Analytics.InnovationActivity');
  const LangId = getLanguageId();
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [openFlash, setOpenFlash] = useState(true);

  const { data: contestActive, isLoading: IsloadingContestActive } = api.contest.getAnalyticsActive.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: RoomActive, isLoading: isLoadingRoomActive } = api.room.getRoomAnalyticsActive.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: categoryActive, isLoading: isLoadinCategoryActive } = api.category.getAnalyticsActive.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: ideasOutActivity, isLoading: isLoadingIdeasOutActivity } = api.ideas.getIdeasOutActivityCount.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: bags, isLoading: bagsLoading } = api.bag.getAllAnalyticsActive.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  if (isLoadingIdeasOutActivity || bagsLoading || isLoadinCategoryActive || isLoadingRoomActive || IsloadingContestActive) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const OptionsSelector: Option[] = [
    ...(contestActive
      ? contestActive.map((item) => ({
          category: t('contest'),
          type: 'contest',
          label: item.contestInfo.find((x) => x.languageId === LangId)?.title ?? item.contestInfo[0]?.title ?? '',
          id: item.id
        }))
      : []),
    ...(RoomActive
      ? RoomActive.map((item) => ({
          category: t('room'),
          type: 'room',
          label: item?.roomInfo?.find((x) => x.languageId === LangId)?.name ?? item.roomInfo[0]?.name ?? '',
          id: item.id
        }))
      : []),
    ...(bags
      ? bags.map((item) => ({
          category: t('bag'),
          type: 'bag',
          label: item?.bagInfo?.find((x) => x.languageId === LangId)?.name ?? item.bagInfo[0]?.name ?? '',
          id: item.id
        }))
      : []),
    ...(categoryActive
      ? categoryActive.map((item) => ({
          category: t('category'),
          type: 'category',
          label: item.name ?? '',
          id: item.id
        }))
      : []),
    { category: t('others'), type: 'others', label: t('ideasOut'), id: '210' }
  ];

  const handleAutocompleteChange = (event: any, newValue: Option | null) => {
    setSelectedOption(newValue);
  };

  if (IsloadingContestActive || isLoadingRoomActive || isLoadinCategoryActive || isLoadingIdeasOutActivity) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div>
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <CardGeneral counter={contestActive?.length ?? 0} icon tooltip={t('tooltipCard1')} title={t('titleCard2')} />
        <CardGeneral counter={RoomActive?.length ?? 0} icon tooltip={t('tooltip2')} title="Salas activas " />
        <CardGeneral counter={categoryActive?.length ?? 0} icon tooltip={t('tooltip2')} title={t('titleCard3')} />
        <CardGeneral counter={bags?.length ?? 0} icon={true} tooltip={t('tooltip2')} title={t('titleCard4')} />
        <CardGeneral counter={ideasOutActivity ?? 0} icon tooltip={t('tooltip3')} title={t('titlesCard5')} />
      </div>
      <div className="my-6 flex justify-end">
        <Autocomplete
          id="grouped-demo"
          options={OptionsSelector.sort((a, b) => -b.category.localeCompare(a.category))}
          groupBy={(option) => option.category}
          getOptionLabel={(option) => option.label}
          sx={{ width: 300 }}
          onChange={handleAutocompleteChange}
          renderInput={(params) => <TextField {...params} label={t('autocompletlabel')} />}
        />
      </div>
      <div className="my-9">
        {(!selectedOption && openFlash) && <FlashMessage open onClose={() => setOpenFlash(false)} severity="info" message={t('flashMessage')} />}
        {selectedOption && selectedOption.type === 'room' && (
          <ViewRoom dateStart={dateStart} dateEnd={dateEnd} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} id={selectedOption.id} />
        )}
        {selectedOption && selectedOption.type === 'bag' && (
          <ViewBags dateStart={dateStart} dateEnd={dateEnd} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} id={selectedOption.id} />
        )}
        {selectedOption && selectedOption.type === 'contest' && (
          <ViewContest dateStart={dateStart} dateEnd={dateEnd} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} id={selectedOption.id} />
        )}
        {selectedOption && selectedOption.type === 'category' && (
          <ViewCategory dateStart={dateStart} dateEnd={dateEnd} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} id={selectedOption.id} />
        )}
        {selectedOption && selectedOption.type === 'others' && (
          <ViewOthers dateStart={dateStart} dateEnd={dateEnd} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
        )}
      </div>
    </div>
  );
};

export default withLanguage(ActivityInnovation);
