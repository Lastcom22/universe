/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react'
import { type HTMLInputTypeAttribute } from "react";
import { TextareaAutosize } from '@mui/material';

interface TextAreaWithTitleProps {
  label?: string;
  id: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  containerClassName?: string;
  defaultValue?: string | number | readonly string[];
  rows?: number;
  subtitle?:string
  onChange?: (value: any) => void;
}
const TextAreaWithTitle = React.forwardRef(({ id, label, required, disabled, defaultValue, onChange, className,containerClassName, placeholder, rows, subtitle }: TextAreaWithTitleProps, ref: React.ForwardedRef<HTMLTextAreaElement>) => {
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
      <TextareaAutosize 
            minRows={rows}
            required={true}
            id="create-idea-describe" 
            ref={ref} 
            placeholder={placeholder}
            className={`my-2 block w-full rounded-md border-2 px-4 py-2 focus:outline-none border-[#ccc] p-1 text-[#555] disabled:cursor-not-allowed disabled:bg-[#eee] ${className ?? ''}`}/>
      <p className='text-primary text-[10px] text-right'>
        {subtitle}
      </p>
    </div>
  );
});

TextAreaWithTitle.displayName = "TextAreaWithTitle"

export default TextAreaWithTitle;
