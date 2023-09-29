import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { useRef, useState, useEffect } from 'react';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Chip from '@mui/material/Chip';
import GeneralView from './GeneralView/GeneralView';
import ParticipationAndTalent from './ParticipationAndTalent/ParticipationAndTalent';
import ActivityInnovation from './InnovationActivity/InnovationActivity';
import FunnelInnovation from './FunnelInnovation/FunnelInnovation';
import QualityOfIdeas from './qualityOfIdeas/ViewQualityOfIdeas';

const Analytics = ({}: WithPermissionProps) => {
  const [value, setValue] = useState('1');
  const [active, setActive] = useState<string | null>('day');
  const [startDateProps, setStartDateProps] = useState('');
  const [endDateProps, setEndDateProps] = useState('');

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

    setActive(activeP)

    setStartDateProps(formattedStartDateStr)
  };

  const handelAllTime = (activep: string) => {

    const currentDate = new Date('2023-01-01');
    const sixMonthsAgo = new Date(currentDate);

    const formattedStartDateStr = sixMonthsAgo.toISOString().substr(0, 10);

    startDate.current?.setAttribute('value', formattedStartDateStr);

    setActive(activep)

    setStartDateProps(formattedStartDateStr)

  }

   useEffect(() => {
    const currentDate = new Date();
    const formattedStartDate = new Date(currentDate);
    formattedStartDate.setMonth(formattedStartDate.getMonth() - 1);
    const formattedEndDate = currentDate;

    const formattedStartDateStr = formattedStartDate.toISOString().substr(0, 10);
    const formattedEndDateStr = formattedEndDate.toISOString().substr(0, 10);

    startDate.current?.setAttribute('value', formattedStartDateStr);
    startDate.current?.setAttribute('max', formattedEndDateStr);

    EndDate.current?.setAttribute('value', formattedEndDateStr);
    EndDate.current?.setAttribute('max', formattedEndDateStr);

    setStartDateProps(formattedStartDateStr)
    setEndDateProps(formattedEndDateStr)

  }, []);

  const OnchangeStartDate = (val: string) => {
    setStartDateProps(val)
  }

  const OnchangeEndDate = (val: string) => {
    setEndDateProps(val)
  }

  return (
    <div className="w-full max-w-6xl">
      <div className="lg:flex lg:justify-between ml-16 justify-center space-y-2">
        <h3>Analytics</h3>
        <div className="lg:flex lg:flex-wrap lg:items-center lg:space-x-1 space-y-2 space-x-2">
          <Chip label="30 dias" variant="outlined"  sx={{ backgroundColor: active === 'day' ? '#007bff' : '', color: active === 'day' ? 'white' : 'black' }} onClick={()=> handleSixMonthsClick(1, 'day')} className='mt-1'/>
          <Chip label="6 meses" sx={{ backgroundColor: active === 'week' ? '#007bff' : '', color: active === 'week' ? 'white' : 'black'}} variant="outlined" onClick={()=> handleSixMonthsClick(6, 'week')} />
          <Chip label="Todo el tiempo" sx={{ backgroundColor: active === 'all' ? '#007bff' : '', color: active === 'all' ? 'white' : 'black'}} variant="outlined"  onClick={() => handelAllTime('all')} />
          <input
            className="rounded-md border border-2 border-[#ccc] p-1 px-3 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]"
            required={true}
            onChange={(val)=> OnchangeStartDate(val.target.value)}
            id="create-contest-startDate"
            ref={startDate}
            type="date"
          />
          <input
            className="rounded-md border border-2 border-[#ccc] p-1 px-3 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]"
            required={true}
            onChange={(val)=> OnchangeEndDate(val.target.value)}
            id="create-contest-startDate"
            ref={EndDate}
            type="date"
          />
        </div>
      </div>
      <Box sx={{ width: '100%', typography: 'body1', marginTop: '50px' }}>
        <TabContext value={value} >
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <TabList onChange={handleChange} scrollButtons='auto' variant="scrollable" allowScrollButtonsMobile>
              <Tab sx={{ px: 6 }} label="Vista General" value="1" />
              <Tab label="Participacion y talento" value="2" />
              <Tab sx={{ px: 5 }} label="Actividad de innovacion" value="3" />
              <Tab label="Envudo de innovacion" value="4" />
              <Tab label="Calidad de las ideas" value="5" />
            </TabList>
          </Box>
          <TabPanel value="1">
            <GeneralView dateStart={startDateProps} dateEnd={endDateProps} />
          </TabPanel>
          <TabPanel value="2">
            <ParticipationAndTalent />
          </TabPanel>
          <TabPanel value="3">
            <ActivityInnovation />
          </TabPanel>
          <TabPanel value="4">
            <FunnelInnovation />
          </TabPanel>
          <TabPanel value="5">
            <QualityOfIdeas />
          </TabPanel>
        </TabContext>
      </Box>
    </div>
  );
};

export default withPermission(Analytics);
