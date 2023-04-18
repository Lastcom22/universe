import { TextField } from '@mui/material';
import { type BaseSyntheticEvent } from 'react';
import TitleRequired from '../TitleRequired';

interface TextFieldWithTitleProps {
  description?: string;
  label?: string;
  id: string;
  required?: boolean;
  subtitle?: string;
  containerClassName?: string;
  type: string;
  onChange: (e: BaseSyntheticEvent) => void;
  value?: string;
  fileNames: string;
  inputProps: { accept?: string[]; multiple: boolean };
}

export const TextFieldWithTitle = ({
  label,
  onChange,
  required,
  id,
  containerClassName,
  subtitle,
  type,
  value,
  fileNames,
  inputProps
}: TextFieldWithTitleProps) => {
  return (

    <div className={`my-5 w-full ${containerClassName ?? ''}`}>
      <TitleRequired id={id} label={label} required={required} />

      <div className="my-3 flex w-full items-center rounded-lg bg-slate-100 shadow shadow-slate-400">
        <TextField required={required} onChange={onChange} value={value} type={type} className="w-full" inputProps={inputProps}>
          {fileNames}
        </TextField>
      </div>
      <p className="border-b text-right text-[10px] text-primary">{subtitle}</p>
    </div>
  );
};
export default TextFieldWithTitle;
