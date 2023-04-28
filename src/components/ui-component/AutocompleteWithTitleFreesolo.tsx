import React, { type SyntheticEvent } from 'react';
import { Autocomplete } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import Advice from './Advice';
import TitleRequired from './TitleRequired';
import Chip from '@mui/material/Chip';

interface AutocompleteWithTitleFreesoloProps {
  id: string;
  onChange: (event: SyntheticEvent, value: string | string[] | null) => void;
  multiple: boolean;
  options: string[];
  value: string[];
  renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
  label?: string;
  subtitle?: string;
  containerClassName?: string;
  required?: boolean;
  advice?: JSX.Element;
  onDelete?: (value: string) => void;
  isOptionEqualToValue?: (props: string, value: string) => boolean
}

const AutocompleteWithTitleFreesolo = React.forwardRef(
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
  }: AutocompleteWithTitleFreesoloProps) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} label={label} required={required} />

        <Autocomplete
          id={id}
          freeSolo={true}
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
                key={value}
                label={value}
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

AutocompleteWithTitleFreesolo.displayName = 'AutocompleteWithTitleFreesolo';
export default AutocompleteWithTitleFreesolo;
