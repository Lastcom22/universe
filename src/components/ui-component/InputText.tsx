/* eslint-disable @typescript-eslint/no-explicit-any */
import { type HTMLInputTypeAttribute } from "react";

interface InputTextProps {
  label: string;
  id: string;
  type: HTMLInputTypeAttribute;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string | number | readonly string[];
  onChange?: (value: any) => void;
}
const InputText = ({ id, label, type, required, disabled, defaultValue, onChange }: InputTextProps) => {
  return (
    <div className="my-5 w-full">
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
      <input
        className="my-2 block w-full rounded border border-[#ccc] p-1 px-3 text-[#555] disabled:cursor-not-allowed disabled:bg-[#eee]"
        id={id}
        disabled={disabled}
        type={type}
        value={defaultValue}
        onChange={(ev) => {
          if (onChange) onChange(ev.target.value);
        }}
      />
    </div>
  );
};

export default InputText;
