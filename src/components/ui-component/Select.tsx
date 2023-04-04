import React from 'react';
import { type HTMLInputTypeAttribute } from 'react';

type OptionType = { value: string; text: string };

interface SelectProps {
  label?: string;
  id: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
  options: OptionType[];
  defaultValue?: string;
  onChange?: (value: any) => void;
}
const Select = React.forwardRef(
  (
    { id, label, required, disabled, options, defaultValue, onChange, className, containerClassName, placeholder }: SelectProps,
    ref: React.ForwardedRef<HTMLInputElement>
  ) => {
    return (
      <div className={`my-5 w-full ${containerClassName}`}>
        {!!label && (
          <label htmlFor={id} className="block font-semibold">
            {required ? (
              <abbr title="necesario" className="cursor-help">
                *
              </abbr>
            ) : (
              ''
            )}
            {label}
          </label>
        )}
        <select
          className={`my-2 block w-full rounded border border-[#ccc] p-1 px-3 text-[#555] disabled:cursor-not-allowed disabled:bg-[#eee] ${className}`}
          onChange={(ev) => {
            if (onChange) onChange(ev.target.value);
          }}
          name=""
          id={id}
        >
          {options.map((elem: OptionType) => {
            return (
              <option key={elem.value} value={elem.value} selected={defaultValue === elem.value}>
                {elem.text}
              </option>
            );
          })}
        </select>
      </div>
    );
  }
);

export default Select;
