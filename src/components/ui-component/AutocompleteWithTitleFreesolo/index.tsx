import React, { type SyntheticEvent } from 'react';
import { Autocomplete } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import Advice from '@/components/ui-component/Advice';
import TitleRequired from '@/components/ui-component/TitleRequired';
import Chip from '@mui/material/Chip';

interface AutocompleteWithTitleFreesoloProps {
  id: string;
  onChange: (event: SyntheticEvent, value: string | string[] | null) => void;
  multiple: boolean;
  options: string[];
  value: string[];
  renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
  title?: string;
  subtitle?: string;
  containerClassName?: string;
  required?: boolean;
  advice?: JSX.Element;
  onDelete?: (value: string) => void;
  isOptionEqualToValue?: (props: string, value: string) => boolean;
}

const AutocompleteWithTitleFreesolo = React.forwardRef(
  ({
    id,
    value,
    onChange,
    multiple,
    options,
    renderInput,
    title,
    subtitle,
    containerClassName,
    required,
    advice,
    onDelete,
    isOptionEqualToValue
  }: AutocompleteWithTitleFreesoloProps) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} title={title} required={required} />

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
              return (
                <Chip
                  key={value}
                  label={value}
                  color={'secondary'}
                  onDelete={() => {
                    onDelete?.(value);
                  }}
                />
              );
            })
          }
        />
        <p className="label-text-xs text-right text-primary ">{subtitle}</p>

        {advice && value.length > 0 && (
          <Advice
            parentClassName="w-full py-10 mb-10 bg-[#fcf8e3] rounded-md text-[#8a6d3b] text-justify px-4 flex flex-row justify-start border-[#faebcc] border"
            className="flex flex-1"
            advice={advice}
          />
        )}
      </div>
    );
  }
);

AutocompleteWithTitleFreesolo.displayName = 'AutocompleteWithTitleFreesolo';
export default AutocompleteWithTitleFreesolo;
