import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { useRef, useState } from 'react';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import GeneralView from './GeneralView';
import ParticipationAndTalent from './ParticipationAndTalent';


const Analytics = ({}: WithPermissionProps) => {
    const [value, setValue] = useState('1');

    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
      setValue(newValue);
    };
  
  const startDate = useRef<HTMLInputElement>(null);
  const EndDate = useRef<HTMLInputElement>(null);



  return (
    <div>
      <div className="flex justify-between">
        <h3>Analytics</h3>
        <Stack direction="row" spacing={1}>
          <Chip label="30 dias" sx={{ backgroundColor: '#007bff', color: 'white' }} onClick={() => console.log('click')} />
          <Chip label="6 meses" variant="outlined" onClick={() => console.log('click')} />
          <Chip label="Todo el tiempo" variant="outlined" onClick={() => console.log('click')} />
          <input
            className={`ml-9 block w-full rounded rounded-md border border-2 border-[#ccc] p-1 px-3 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
            required={true}
            id="create-contest-startDate"
            ref={startDate}
            type="date"
          />
           <input
            className={`block w-full rounded rounded-md border border-2 border-[#ccc] p-1 px-3 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
            required={true}
            id="create-contest-startDate"
            ref={EndDate}
            type="date"
          />
        </Stack>
      </div>
      <Box sx={{ width: '100%', typography: 'body1', marginTop: '50px' }}>
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList onChange={handleChange} aria-label="lab API tabs example">
            <Tab sx={{ px: 9 }} label="Vista General" value="1" />
            <Tab label="Participacion y talento" value="2" />
            <Tab sx={{ px: 7 }} label="Actividad de innovacion" value="3" />
            <Tab label="Envudo de innovacion" value="4" />
            <Tab label="Calidad de las ideas" value="5" />
          </TabList>
        </Box>
        <TabPanel value="1"><GeneralView /></TabPanel>
        <TabPanel value="2"><ParticipationAndTalent /></TabPanel>
        <TabPanel value="3">Item Three</TabPanel>
        <TabPanel value="4">Item Three</TabPanel>
        <TabPanel value="5">Item Three</TabPanel>
      </TabContext>
    </Box>
    </div>
  );
};

export default withPermission(Analytics);
