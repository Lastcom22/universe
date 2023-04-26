import React, { type SyntheticEvent } from 'react';
import { Autocomplete } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import Advice from './Advice';
import TitleRequired from './TitleRequired';

export type AutocompleteInput = {
  id: string;
  label: string;
};

interface AutocompleteWithTitleProps {
  id: string;
  freeSolo: boolean;
  onChange: (event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => void;
  multiple: boolean;
  options: AutocompleteInput[];
  value: AutocompleteInput[];
  renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
  label?: string;
  subtitle?: string;
  containerClassName?: string;
  required?: boolean;
  advice?: JSX.Element;
  isOptionEqualToValue?: (props: AutocompleteInput, value: AutocompleteInput) => boolean
}

const AutocompleteWithTitle = React.forwardRef(
  ({
    id,
    value,
    freeSolo,
    onChange,
    multiple,
    options,
    renderInput,
    label,
    subtitle,
    containerClassName,
    required,
    advice,
    isOptionEqualToValue
  }: AutocompleteWithTitleProps) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} label={label} required={required} />

        <Autocomplete
          id={id}
          freeSolo={freeSolo}
          value={value}
          isOptionEqualToValue={isOptionEqualToValue}
          onChange={onChange}
          multiple={multiple}
          options={options}
          renderInput={renderInput}
          aria-required={required}
        />
        <p className="text-right text-[10px] text-primary ">{subtitle}</p>

        {advice && value.length > 0 && <Advice advice={advice} />}
      </div>
    );
  }
);

AutocompleteWithTitle.displayName = 'AutocompleteWithTitle';
export default AutocompleteWithTitle;
