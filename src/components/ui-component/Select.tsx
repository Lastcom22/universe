import React from 'react';

type OptionType = { value: string | null; text: string };

interface SelectProps {
  label?: string;
  id: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  options: OptionType[];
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
          {options.map((elem: OptionType) => {
            return (
              <option key={elem.value} value={elem.value ?? ""}>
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
