/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import * as React from 'react';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import { useRouter } from 'next/router';
import FormControl from '@mui/material/FormControl';
import Select, { type SelectChangeEvent } from '@mui/material/Select';

const SelectAccount = () => {
  const [account, setAccount] = React.useState('');
  const router = useRouter();

  const handleChange = (event: SelectChangeEvent) => {
    setAccount(event.target.value as string);
  };

  const newAccount = () => {
    router.push('/metabo/account/new').catch((err) => console.log(err));
  };

  return (
    <div className='w-full'>
     
      <div className="flex flex-col lg:flex-row lg:p-8 p-3">
        <div className="m-2 w-full rounded p-4 text-center shadow-md lg:w-full lg:p-16" style={{ backgroundColor: '#7fd0c8' }}>
          <h2 className="mb-8 px-10">Choose an account</h2>
          <Box>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Account</InputLabel>
              <Select value={account} label="Account" onChange={handleChange} sx={{ backgroundColor: 'white' }}>
                <MenuItem value="">
                  <em>Select</em>
                </MenuItem>
                <MenuItem value={10}>Option1</MenuItem>
                <MenuItem value={20}>option2</MenuItem>
                <MenuItem value={30}>option3</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </div>
        <div className="m-2 w-full rounded p-4 text-center shadow-md lg:w-full lg:p-16" style={{ backgroundColor: '#7fd0c8' }}>
          <h2 className="mb-5 " style={{ whiteSpace: 'nowrap' }}>
            Create a new account
          </h2>
          <button onClick={newAccount} className="mt-2 rounded bg-white px-4 py-2">
            New Account
          </button>
        </div>
      </div>
    </div>
    
  );
};

export default SelectAccount;
