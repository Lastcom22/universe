import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { useTranslations } from 'next-intl';
import { useRef, useState, useEffect } from 'react';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Chip from '@mui/material/Chip';
import GeneralView from './GeneralView/GeneralView';
import ParticipationAndTalent from './ParticipationAndTalent/ParticipationAndTalent';
import ActivityInnovation from './InnovationActivity/InnovationActivity';
import FunnelInnovation from './FunnelInnovation/FunnelInnovation';
import QualityOfIdeas from './qualityOfIdeas/ViewQualityOfIdeas';
import { type EdgeConfig } from '@/types/edge_config';

const Analytics = ({ setting }: { setting: EdgeConfig } & WithPermissionProps) => {
  const t = useTranslations('Analytics');

  const release_date = setting.ceo.release_date;

  const [value, setValue] = useState('1');
  const [active, setActive] = useState<string | null>('day');
  const [startDateProps, setStartDateProps] = useState('');
  const [endDateProps, setEndDateProps] = useState('');

  const [rawDateEnd, setRawDateEnd] = useState<string>();
  const [rawDateStar, setRawDateStar] = useState<string>();

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const startDate = useRef<HTMLInputElement>(null);
  const EndDate = useRef<HTMLInputElement>(null);

  const handleSixMonthsClick = (time: number, activeP: string) => {
    const currentDate = new Date();
    const sixMonthsAgo = new Date(currentDate);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - time);

    const formattedStartDateStr = sixMonthsAgo.toISOString().substr(0, 10);

    startDate.current?.setAttribute('value', formattedStartDateStr);

    setActive(activeP);

    setStartDateProps(formattedStartDateStr);
    setRawDateStar(sixMonthsAgo.toISOString());
  };

  const handelAllTime = (activep: string) => {
    const currentDate = new Date(setting.ceo.release_date);
    const sixMonthsAgo = new Date(currentDate);

    const formattedStartDateStr = sixMonthsAgo.toISOString().substr(0, 10);

    startDate.current?.setAttribute('value', formattedStartDateStr);

    setActive(activep);

    setStartDateProps(formattedStartDateStr);
    setRawDateStar(sixMonthsAgo.toISOString());
  };

  useEffect(() => {
    const currentDate = new Date();
    const formattedStartDate = new Date(currentDate);
    formattedStartDate.setMonth(formattedStartDate.getMonth() - 1);
    const formattedEndDate = currentDate;

    setRawDateEnd(formattedEndDate.toISOString());
    setRawDateStar(formattedStartDate.toISOString());

    const formattedStartDateStr = formattedStartDate.toISOString().substr(0, 10);
    const formattedEndDateStr = formattedEndDate.toISOString().substr(0, 10);

    startDate.current?.setAttribute('value', formattedStartDateStr);
    startDate.current?.setAttribute('max', formattedEndDateStr);

    EndDate.current?.setAttribute('value', formattedEndDateStr);
    EndDate.current?.setAttribute('max', formattedEndDateStr);

    setStartDateProps(formattedStartDateStr);
    setEndDateProps(formattedEndDateStr);
  }, []);

  const OnchangeStartDate = (val: string) => {
    setStartDateProps(val);
    const startDate = new Date(val);
    const DateStartISO = startDate.toISOString();
    setRawDateStar(DateStartISO);
  };

  const OnchangeEndDate = (val: string) => {
    setEndDateProps(val);
    const DateEnd = new Date(val);
    DateEnd.setDate(DateEnd.getDate() + 1);
    const DateEndISO = DateEnd.toISOString();
    setRawDateEnd(DateEndISO);
  };

  if (!startDateProps || !endDateProps || !rawDateStar || !rawDateEnd) return <>...</>;

  return (
    <div className="w-full max-w-6xl">
      <div className="ml-16 justify-center space-y-2 lg:flex lg:justify-between">
        <h3>Analytics</h3>
        <div className="space-x-2 space-y-2 lg:flex lg:flex-wrap lg:items-center lg:space-x-1">
          <Chip
            label={t('day')}
            variant="outlined"
            sx={{ backgroundColor: active === 'day' ? '#007bff' : '', color: active === 'day' ? 'white' : 'black' }}
            onClick={() => handleSixMonthsClick(1, 'day')}
            className="mt-1 hover:bg-blue-600"
          />
          <Chip
            label={t('month')}
            sx={{ backgroundColor: active === 'week' ? '#007bff' : '', color: active === 'week' ? 'white' : 'black' }}
            variant="outlined"
            onClick={() => handleSixMonthsClick(6, 'week')}
            className=" hover:bg-blue-600"
          />
          <Chip
            label={t('allTime')}
            sx={{ backgroundColor: active === 'all' ? '#007bff' : '', color: active === 'all' ? 'white' : 'black' }}
            variant="outlined"
            onClick={() => handelAllTime('all')}
            className=" hover:bg-blue-600"
          />
          <input
            className="rounded-md border border-[#ccc] p-1 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]"
            required={true}
            onChange={(val) => OnchangeStartDate(val.target.value)}
            id="create-contest-startDate"
            ref={startDate}
            type="date"
          />
          <input
            className="rounded-md border border-[#ccc] p-1 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]"
            required={true}
            onChange={(val) => OnchangeEndDate(val.target.value)}
            id="create-contest-startDate"
            ref={EndDate}
            type="date"
          />
        </div>
      </div>
      <Box sx={{ width: '100%', typography: 'body1', marginTop: '50px' }}>
        <TabContext value={value}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <TabList onChange={handleChange} scrollButtons="auto" variant="scrollable" allowScrollButtonsMobile>
              <Tab sx={{ px: 6 }} label={t('viewGeneral')} value="1" />
              <Tab label={t('ParticipationAndTalent')} value="2" />
              <Tab sx={{ px: 5 }} label={t('ActividadInnovacion')} value="3" />
              <Tab label={t('funnelInnovation')} value="4" />
              <Tab label={t('QualityIdeas')} value="5" />
            </TabList>
          </Box>
          <TabPanel value="1">
            <GeneralView dateStart={startDateProps} dateEnd={endDateProps} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
          </TabPanel>
          <TabPanel value="2">
            <ParticipationAndTalent dateStart={startDateProps} dateEnd={endDateProps} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
          </TabPanel>
          <TabPanel value="3">
            <ActivityInnovation dateStart={startDateProps} dateEnd={endDateProps} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
          </TabPanel>
          <TabPanel value="4">
            <FunnelInnovation dateStart={startDateProps} dateEnd={endDateProps} rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
          </TabPanel>
          <TabPanel value="5">
            <QualityOfIdeas rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} release_date={release_date} />
          </TabPanel>
        </TabContext>
      </Box>
    </div>
  );
};

export default withPermission(Analytics);
