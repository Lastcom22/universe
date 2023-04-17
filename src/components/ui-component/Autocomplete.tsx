import React from 'react';
import { Autocomplete as AutoCompleteMui } from '@mui/material';

interface AutocompleteProps {
  id: string;
  freeSolo: boolean;
  onChange: () => void;
  multiple: boolean;
  options: string[];
  renderInput: () => React.ReactNode;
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
Autocomplete.displayName = 'Autocomplete';
export default Autocomplete;
