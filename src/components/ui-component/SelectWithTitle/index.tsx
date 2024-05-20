import React from 'react';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { Select, MenuItem } from '@mui/material';
import { InputLabel, FormControl } from '@mui/material';
import { CircularProgress } from '@mui/material';

export type SelectInput = { value: string; text: string };

interface SelectWithTitleProps {
  title?: string;
  label?: string;
  loading?: boolean;
  id: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  value?: string;
  options: SelectInput[];
  subtitle?: string;
  onChange?: (value: string) => void;
}
const SelectWithTitle = React.forwardRef(
  (
    { id, title, loading, label, required, options, value, onChange, className, subtitle, containerClassName }: SelectWithTitleProps,
    ref: React.ForwardedRef<HTMLSelectElement>
  ) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        {loading ? (
          <CircularProgress />
        ) : (
          <>
            <TitleRequired id={id} title={title} required={required} />
            <FormControl variant="outlined" style={{ width: '100%' }}>
              <InputLabel id={`test-select-label-${id}`}>{label}</InputLabel>
              <Select
                label={label}
                className={`${className ?? ''}`}
                onChange={(ev) => {
                  onChange?.(ev.target.value);
                }}
                id={id}
                ref={ref}
                value={value}
              >
                {options.map((elem: SelectInput) => {
                  return (
                    <MenuItem key={`${id}${elem.value ?? ''}`} value={elem.value ?? ''}>
                      {elem.text}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
            {subtitle && <p className="label-text-xs text-right text-primary ">{subtitle}</p>}
          </>
        )}
      </div>
    );
  }
);
SelectWithTitle.displayName = 'SelectWithTitle';
export default SelectWithTitle;
