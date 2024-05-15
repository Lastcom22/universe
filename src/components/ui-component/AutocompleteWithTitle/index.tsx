import React, { type SyntheticEvent } from 'react';
import { Autocomplete, type AutocompleteInputChangeReason } from '@mui/material';
import { type AutocompleteRenderInputParams } from '@mui/material';
import Advice from '@/components/ui-component/Advice';
import TitleRequired from '@/components/ui-component/TitleRequired';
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
  title?: string;
  subtitle?: string;
  disableClearable?: boolean;
  containerClassName?: string;
  required?: boolean;
  loading?: boolean;
  advice?: JSX.Element;
  onDelete?: (value: AutocompleteInput) => void;
  isOptionEqualToValue?: (props: AutocompleteInput, value: AutocompleteInput) => boolean;
  disabled?: boolean;
  onInputChange?: (event: SyntheticEvent, value: string, reason: AutocompleteInputChangeReason) => void;
}

const AutocompleteWithTitle = React.forwardRef(
  ({
    id,
    value,
    onChange,
    multiple,
    options,
    renderInput,
    title,
    subtitle,
    disableClearable,
    loading,
    containerClassName,
    required,
    advice,
    onInputChange,
    onDelete,
    isOptionEqualToValue,
    disabled
  }: AutocompleteWithTitleProps) => {
    return (
      <div className={`my-5 w-full break-words ${containerClassName ?? ''}`}>
        <TitleRequired id={id} title={title} required={required} />

        <Autocomplete
          id={id}
          value={value}
          isOptionEqualToValue={isOptionEqualToValue}
          onChange={onChange}
          multiple={multiple}
          onInputChange={onInputChange}
          options={options}
          disableClearable={disableClearable}
          renderInput={renderInput}
          aria-required={required}
          disabled={disabled}
          loading={loading}
          renderTags={(values) =>
            values.map((value) => {
              return (
                <Chip
                  key={value.id}
                  label={value.label}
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

AutocompleteWithTitle.displayName = 'AutocompleteWithTitle';
export default AutocompleteWithTitle;
