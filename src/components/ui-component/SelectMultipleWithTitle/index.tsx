import React from 'react';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { Select, MenuItem, type SelectChangeEvent, Checkbox } from '@mui/material';
import { InputLabel, FormControl } from '@mui/material';

export type SelectMultipleInput = { value: string; text: string };

interface SelectMultipleWithTitleProps {
  title?: string;
  label?: string;
  id: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  value: string[];
  options: SelectMultipleInput[];
  subtitle?: string;
  onChange: (select: string[]) => void;
  renderValue?: (selected: string[]) => void;
}

const SelectMultipleWithTitle = React.forwardRef(
  (
    { id, title, label, required, options, value, onChange, className, subtitle, containerClassName }: SelectMultipleWithTitleProps,
    ref: React.ForwardedRef<HTMLSelectElement>
  ) => {
    const handleChangeSelectMultiple = (event: SelectChangeEvent<string[]>) => {
      const {
        target: { value }
      } = event;
      onChange(value as string[]);
    };

    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} title={title} required={required} />
        <FormControl variant="outlined" style={{ width: '100%' }}>
          <InputLabel id={`test-select-label-${id}`}>{label}</InputLabel>
          <Select
            renderValue={(val) => {
              const valueString = options.reduce((acc, elem) => {
                return acc.concat(val.includes(elem.value) ? elem.text + ', ' : '');
              }, '');
              return valueString.slice(0, valueString.length - 2);
            }}
            label={label}
            className={`${className ?? ''}`}
            onChange={(ev) => {
              handleChangeSelectMultiple(ev);
            }}
            id={id}
            ref={ref}
            value={value}
            multiple={true}
          >
            {options.map((elem: SelectMultipleInput) => {
              return (
                <MenuItem key={`${id}${elem.value ?? ''}`} value={elem.value ?? ''}>
                  <Checkbox checked={value.indexOf(elem.value) > -1} />
                  {elem.text}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
        {subtitle && <p className="label-text-xs text-right text-primary ">{subtitle}</p>}
      </div>
    );
  }
);
SelectMultipleWithTitle.displayName = 'SelectMultipleWithTitle';
export default SelectMultipleWithTitle;
