import Image from 'next/image';
import { TextField } from '@mui/material';
import { enUS } from '@mui/material/locale/index';
interface TextFieldProps {
  
  
  description?: string;
  label?: string;
  id: string;
  required?: boolean;
  disabled?: boolean;
  subtitle?: string;
  containerClassName?: string;
  ButtonText?: string
}
<TextField className="align-center mb-5 flex w-full bg-slate-100 focus:outline-none" type="file" />
export const TextFields = ({label,required,id,disabled,containerClassName,subtitle,ButtonText }: TextFieldProps) => {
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
        
        <TextField type='file' className="w-full"></TextField>
        </div>
        <p className='text-primary text-[10px] text-right border-b'>
        {subtitle}
      </p>
    
    </div>
  );
};
export default TextFields;


