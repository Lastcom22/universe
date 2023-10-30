import * as React from 'react';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

export type typesSelectMetabo = {
  value?: string;
  select?: boolean;
  onChange?: (value: string) => void;
  label: string;
  items: {
    value: string;
    name: string;
  }[];
};

const SelectMetabo = ({ value, onChange, items, label, select }: typesSelectMetabo) => {
    
  return (
    <div className='lg:w-[500px] w-[320px]'>
      <FormControl fullWidth>
        <InputLabel>{label}</InputLabel>
        <Select
          value={value}
          label={label}
          onChange={(ev) => {
            onChange?.(ev.target.value);
          }}
          sx={{ backgroundColor: 'white', height:40 }}
        >
          {select && (
            <MenuItem value="">
              <em>Select</em>
            </MenuItem>
          )}

          {items.map((it, i) => (
            <MenuItem key={i} value={it.value}>
              {it.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  );
};

export default SelectMetabo;
