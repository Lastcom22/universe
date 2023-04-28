import React from 'react';
import TitleRequired from './TitleRequired';

export type SelectInput = { value: string | null; text: string };

interface SelectProps {
  label?: string;
  id: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  options: SelectInput[];
  defaultValue?: string;
  subtitle?: string;
  onChange?: (value: string) => void;
}
const Select = React.forwardRef(
  (
    {
      id,
      label,
      required,
      options,
      defaultValue,
      onChange,
      className,
      subtitle,
      containerClassName,
    }: SelectProps,
    ref: React.ForwardedRef<HTMLSelectElement>
  ) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} label={label} required={required} />

        <select
          className={`my-2 block w-full rounded border border-[#ccc] p-1 px-3 text-[#555] disabled:cursor-not-allowed disabled:bg-[#eee] ${
            className ?? ''
          }`}
          onChange={(ev) => {
            if (onChange) onChange(ev.target.value);
          }}
          name=""
          id={id}
          ref={ref}
          defaultValue={defaultValue}
        >
          {options.map((elem: SelectInput) => {
            return (
              <option key={id+(elem.value??"")} value={elem.value ?? ""}>
                {elem.text}
              </option>
            );
          })}
        </select>
        <p className="text-right text-[10px] text-primary ">{subtitle}</p>
      </div>
    );
  }
);
Select.displayName = 'Select';
export default Select;
