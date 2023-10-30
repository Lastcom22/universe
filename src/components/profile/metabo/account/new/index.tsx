/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import React from 'react';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { type SelectChangeEvent } from '@mui/material/Select';

const NewAccount = () => {
  const [name, setName] = React.useState('');

  const handleChange = (event: SelectChangeEvent) => {
    setName(event.target.value as string);
  };

  return (
    <div className="flex items-center justify-center">
      <form className="mb-4 rounded bg-white px-8 pb-8 pt-6 shadow-md">
        <div className="mb-4">
          <label className="mb-2 block text-sm font-bold text-gray-700" htmlFor="Name">
            Name
          </label>
          <input
            className="focus:shadow-outline w-full appearance-none rounded border px-3 py-2 leading-tight text-gray-700 shadow focus:outline-none"
            id="Name"
            type="Name"
            placeholder="Name"
          />
        </div>
        <div className="mb-4">
          <label className="mb-2 block text-sm font-bold text-gray-700" htmlFor="Domain">
            Domain
          </label>
          <input
            className="focus:shadow-outline w-full appearance-none rounded border px-3 py-2 leading-tight text-gray-700 shadow focus:outline-none"
            id="Domain"
            type="Domain"
            placeholder="Domain"
          />
        </div>
        <label className="mb-2 block text-sm font-bold text-gray-700" htmlFor="email">
          name
        </label>
        <Box sx={{ minWidth: 500 }}>
          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">Name</InputLabel>
            <Select value={name} label="Age" onChange={handleChange} sx={{ backgroundColor: 'white' }}>
              <MenuItem value="">
                <em>Select</em>
              </MenuItem>
              <MenuItem value={10}>Option1</MenuItem>
              <MenuItem value={20}>option2</MenuItem>
              <MenuItem value={30}>option3</MenuItem>
            </Select>
          </FormControl>
          <p style={{ width: '500px' }}>
            Use <b>production</b> for production-ready account, <b>lite</b> for a lite account, demo for showable pretty <b>demo</b> data or{' '}
            <b>development</b> for test data
          </p>
        </Box>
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
  );
};

export default NewAccount;
