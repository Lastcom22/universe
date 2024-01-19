import { TextField } from '@mui/material';
import { type ChangeEvent } from 'react';
import TitleRequired from '@/components/ui-component/TitleRequired';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface TextFieldWithTitleProps {
  description?: string;
  title?: string;
  id: string;
  succes?: boolean;
  required?: boolean;
  subtitle?: string;
  containerClassName?: string;
  type: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  defaultValue?: string;
  inputProps: { accept?: string[]; multiple: boolean };
}

export const TextFieldWithTitle = ({
  title,
  onChange,
  required,
  id,
  succes,
  containerClassName,
  subtitle,
  type,
  defaultValue,
  inputProps
}: TextFieldWithTitleProps) => {
  return (
    <div className={`my-5 w-full ${containerClassName ?? ''}`}>
      {succes ? (
        <div className="flex gap-3">
          <TitleRequired id={id} title={title} required={required} />
          <CheckCircleIcon className="text-lime-700" />
        </div>
      ) : (
        <TitleRequired id={id} title={title} required={required} />
      )}
      <div className="my-3 flex w-full items-center rounded-lg shadow shadow-slate-400">
        <TextField
          required={required}
          onChange={onChange}
          defaultValue={defaultValue}
          type={type}
          className="w-full"
          inputProps={inputProps}
        />
      </div>
      <p className="label-text-xs border-b text-right">{subtitle}</p>
    </div>
  );
};
export default TextFieldWithTitle;
