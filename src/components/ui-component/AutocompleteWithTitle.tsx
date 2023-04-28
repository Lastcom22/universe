import React, { type SyntheticEvent } from 'react';
import { Autocomplete } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import Advice from './Advice';
import TitleRequired from './TitleRequired';
import Chip from '@mui/material/Chip';

export type AutocompleteInput = {
  id: string;
  label: string;
};

interface AutocompleteWithTitleProps {
  id: string;
  onChange: (event: SyntheticEvent, value: AutocompleteInput | AutocompleteInput[] | null) => void;
  multiple: boolean;
  options: AutocompleteInput[];
  value: AutocompleteInput[];
  renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
  label?: string;
  subtitle?: string;
  containerClassName?: string;
  required?: boolean;
  advice?: JSX.Element;
  onDelete?: (value: AutocompleteInput) => void;
  isOptionEqualToValue?: (props: AutocompleteInput, value: AutocompleteInput) => boolean
}

const AutocompleteWithTitle = React.forwardRef(
  ({
    id,
    value,
    onChange,
    multiple,
    options,
    renderInput,
    label,
    subtitle,
    containerClassName,
    required,
    advice,
    onDelete,
    isOptionEqualToValue
  }: AutocompleteWithTitleProps) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} label={label} required={required} />

        <Autocomplete
          id={id}
          value={value}
          isOptionEqualToValue={isOptionEqualToValue}
          onChange={onChange}
          multiple={multiple}
          options={options}
          renderInput={renderInput}
          aria-required={required}

          renderTags={(values) =>
            values.map((value) => {
              return <Chip
                key={value.id}
                label={value.label}
                color={'secondary'}
                onDelete={() => { onDelete?.(value); }}
              />
              }
              )}
        />
        <p className="text-right text-[10px] text-primary ">{subtitle}</p>

        {advice && value.length > 0 && <Advice advice={advice} />}
      </div>
    );
  }
);

AutocompleteWithTitle.displayName = 'AutocompleteWithTitle';
export default AutocompleteWithTitle;
