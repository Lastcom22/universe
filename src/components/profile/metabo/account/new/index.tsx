/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import React from 'react';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import { Box, FormControl, InputLabel, MenuItem, Typography } from '@mui/material';

const NewAccount = () => {
  const [name, setName] = React.useState('');

  const handleChange = (event: SelectChangeEvent) => {
    setName(event.target.value as string);
  };

  return (
    <div className="w-full">
      <div className='lg:flex items-center lg:justify-center'>
      <form className="mb-4 rounded  bg-white px-8 pb-8 pt-6 shadow-md">
        <div className="mb-4">
          <Typography className="mb-2 block text-sm font-bold text-gray-700">Name</Typography>
          <input
            className="focus:shadow-outline w-full appearance-none rounded border px-3 py-2 leading-tight text-gray-700 shadow focus:outline-none"
            id="Name"
            type="Name"
            placeholder="Name"
          />
        </div>
        <div className="mb-4">
          <Typography className="mb-2 block text-sm font-bold text-gray-700">Domain</Typography>
          <input
            className="focus:shadow-outline w-full appearance-none rounded border px-3 py-2 leading-tight text-gray-700 shadow focus:outline-none"
            id="Domain"
            type="Domain"
            placeholder="Domain"
          />
        </div>
        <Typography className="mb-2 block text-sm font-bold text-gray-700">name</Typography>
        <Box>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Account</InputLabel>
              <Select value={name} label="Account" onChange={handleChange} sx={{ backgroundColor: 'white' }}>
                <MenuItem value="">
                  <em>Select</em>
                </MenuItem>
                <MenuItem value={10}>Option1</MenuItem>
                <MenuItem value={20}>option2</MenuItem>
                <MenuItem value={30}>option3</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <p className="lg:w-[500px] w-[300px]">
            Use <b>production</b> for production-ready account, <b>lite</b> for a lite account, demo for showable pretty <b>demo</b> data or{' '}
            <b>development</b> for test data
          </p>
        <div className="my-8 flex items-center justify-between">
          <button
            className="focus:shadow-outline rounded bg-gray-500 px-4 py-2 font-bold text-white hover:bg-gray-700 focus:outline-none"
            type="submit"
          >
            Cancel
          </button>
          <button
            className="focus:shadow-outline rounded bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700 focus:outline-none"
            type="submit"
          >
            Save
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default NewAccount;
