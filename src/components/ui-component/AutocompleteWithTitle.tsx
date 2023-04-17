import React, { type SyntheticEvent } from 'react';
import { Autocomplete } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import Advice from './Advice';

interface AutocompleteWithTitleProps {
  id: string;
  freeSolo: boolean;
  onChange: (event: SyntheticEvent, value: string | string[] | null) => void;
  multiple: boolean;
  options: string[];
  value: string[];
  renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
  label?: string;
  subtitle?: string;
  containerClassName?: string;
  required?: boolean;
  advice?: JSX.Element
}

const AutocompleteWithTitle = React.forwardRef(
  (
    { id, value, freeSolo, onChange, multiple, options, renderInput, label, subtitle, containerClassName, required, advice }: AutocompleteWithTitleProps
  ) => {
    
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        {!!label && (
          <label htmlFor={id} className="block font-semibold">
            {required ? (
              <abbr title="necesario" className="cursor-help">
                *
              </abbr>
            ) : (
              ''
            )}
            <div className='pb-2'>{label}</div>
          </label>
        )}

        <Autocomplete
          id={id}
          freeSolo={freeSolo}
          value={value}
          onChange={onChange}
          multiple={multiple}
          options={options}
          renderInput={renderInput}
          aria-required={required}
        />
         <p className="text-right text-[10px] text-primary ">{subtitle}</p>
              
         {(advice && value.length > 0) && <Advice advice={advice} />}
      </div>
      
    );
  }
);

AutocompleteWithTitle.displayName = "AutocompleteWithTitle"
export default AutocompleteWithTitle;
