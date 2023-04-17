import { TextField } from '@mui/material';
import { type BaseSyntheticEvent } from 'react';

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
  multiple?: boolean;
}

export const TextFieldWithTitle = ({label, onChange, required, id, containerClassName, subtitle, type, value, fileNames, multiple }: TextFieldWithTitleProps) => {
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
      
      <div className='w-full bg-slate-100 shadow shadow-slate-400 flex items-center my-3 rounded-lg'>
        
        <TextField required={required} onChange={onChange} value={value} type={type} className="w-full" inputProps={{ multiple: multiple }} >
          {fileNames}
        </TextField>
        </div>
        <p className='text-primary text-[10px] text-right border-b'>
        {subtitle}
      </p>
    
    </div>
  );
};
export default TextFieldWithTitle;


