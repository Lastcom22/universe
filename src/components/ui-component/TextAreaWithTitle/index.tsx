/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react'
import { TextareaAutosize } from '@mui/material';
import TitleRequired from '@/components/ui-component/TitleRequired';

interface TextAreaWithTitleProps {
  title?: string;
  id: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  value?: string
  onChange?: (value: any) => void;
  containerClassName?: string;
  rows?: number;
  style?: React.CSSProperties;
  subtitle?: string;
  value?: string
  onChange?: (value: any) => void;
}
const TextAreaWithTitle = React.forwardRef(
  (
    { id, title, required, className, containerClassName, placeholder, rows, subtitle, onChange, value, style }: TextAreaWithTitleProps,
    ref: React.ForwardedRef<HTMLTextAreaElement>
  ) => {
    return (
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} title={title} required={required} />
        <TextareaAutosize
          minRows={rows}
          required={true}
          id="create-idea-describe"
          ref={ref}
          style={style}
          value={value}
          placeholder={placeholder}
          onChange={(ev) => {
            if (onChange) onChange(ev.target.value);
          }}
          className={`my-2 block w-full rounded-md border-2 border-[#ccc] p-1 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee] ${
            className ?? ''
          }`}
          onChange={(ev) => {
            if (onChange) onChange(ev.target.value);
          }}
        />
        <p className="text-right text-[10px] text-primary">{subtitle}</p>
      </div>
    );
  }
);

TextAreaWithTitle.displayName = 'TextAreaWithTitle';

export default TextAreaWithTitle;
