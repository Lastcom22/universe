/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import * as React from 'react';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import { useRouter } from 'next/router';
import FormControl from '@mui/material/FormControl';
import Select, { type SelectChangeEvent } from '@mui/material/Select';

const SelectAccount = () => {
  const [age, setAge] = React.useState('');
  const router = useRouter();

  const handleChange = (event: SelectChangeEvent) => {
    setAge(event.target.value as string);
  };

  const newAccount = () => {
    router.push('/metabo/account/new').catch((err) => console.log(err));
  };

  return (
    <div className="flex items-center justify-center">
      <div className="flex flex-col lg:flex-row">
        <div className="m-2 w-full rounded p-4 text-center shadow-md lg:w-full lg:p-16" style={{ backgroundColor: '#7fd0c8' }}>
          <h2 className="mb-8 px-16">Choose an account</h2>
          <Box sx={{ minWidth: 120 }}>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Age</InputLabel>
              <Select value={age} label="Age" onChange={handleChange} sx={{ backgroundColor: 'white' }}>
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
          <h2 className="mb-8 px-16" style={{ whiteSpace: 'nowrap' }}>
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
