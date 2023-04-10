/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react'
import { type HTMLInputTypeAttribute } from "react";

interface InputTextProps {
  label?: string;
  id: string;
  type: HTMLInputTypeAttribute;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
  defaultValue?: string | number | readonly string[];
  onChange?: (value: any) => void;
}
const InputText = React.forwardRef(({ id, label, type, required, disabled, defaultValue, onChange, className,containerClassName, placeholder }: InputTextProps, ref: React.ForwardedRef<HTMLInputElement>) => {
  return (
    <div className={`my-5 w-full ${containerClassName ?? ''}`}>
      {!!label && <label htmlFor={id} className="block font-semibold">
        {required ? (
          <abbr title="necesario" className="cursor-help">
            *
          </abbr>
        ) : (
          ''
        )}
        {label}
      </label>}
      <input
        className={`my-2 block w-full rounded border border-[#ccc] p-1 px-3 text-[#555] disabled:cursor-not-allowed disabled:bg-[#eee] ${className ?? ''}`}
        id={id}
        ref={ref}
        disabled={disabled}
        type={type}
        value={defaultValue}
        placeholder={placeholder}
        onChange={(ev) => {
          if (onChange) onChange(ev.target.value);
        }}
      />
    </div>
  );
});

InputText.displayName = "InputText"

export default InputText;
