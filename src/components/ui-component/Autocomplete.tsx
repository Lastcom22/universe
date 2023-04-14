import React from 'react';
import { Autocomplete as AutoCompleteMui, TextField } from '@mui/material';

interface AutocompleteProps {
  id: string;
  freeSolo: boolean;
  onChange: () => void;
  multiple: boolean;
  options: string[];
  renderInput: () => any;
  
}

const Autocomplete = React.forwardRef(
  ({ id, freeSolo, onChange, multiple, options, renderInput }: AutocompleteProps, ref: React.ForwardedRef<HTMLInputElement>) => {
    return (
      <AutoCompleteMui
        id={id}
        freeSolo={freeSolo}
        ref={ref}
        onChange={onChange}
        multiple={multiple}
        options={options}
        renderInput={renderInput}
      />
    );
  }
);

export default Autocomplete;
