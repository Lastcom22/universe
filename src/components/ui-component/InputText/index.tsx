/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { type HTMLInputTypeAttribute } from 'react';
import TitleRequired from '@/components/ui-component/TitleRequired';

interface InputTextProps {
  title?: string;
  id: string;
  type: HTMLInputTypeAttribute;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
  defaultValue?: string | number | readonly string[];
  subtitle?: string;
  name?: string;
  value?: string | number;
  onChange?: (value: any) => void;
}
const InputText = React.forwardRef(
  (
    {
      id,
      title,
      name,
      type,
      required,
      disabled,
      defaultValue,
      onChange,
      className,
      containerClassName,
      placeholder,
      subtitle,
      value
    }: InputTextProps,
    ref: React.ForwardedRef<HTMLInputElement>
  ) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} title={title} required={required} />
        <input
          required={required}
          className={`my-2 block w-full rounded border border-[#ccc] p-1 px-3 text-[#555] disabled:cursor-not-allowed disabled:bg-[#eee] ${
            className ?? ''
          }`}
          id={id}
          ref={ref}
          name={name}
          disabled={disabled}
          type={type}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          onChange={(ev) => {
            if (name) {
              if (onChange) onChange(ev.target);
            } else {
              if (onChange) onChange(ev.target.value);
            }
          }}
        />
        <p className="label-text-xs text-right text-primary">{subtitle}</p>
      </div>
    );
  }
);

InputText.displayName = 'InputText';

export default InputText;
