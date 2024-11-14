import { TextField } from '@mui/material';
import { type BaseSyntheticEvent } from 'react';
import TitleRequired from '@/components/ui-component/TitleRequired';
import React from 'react';
import { ImageIdea } from '../ImageIdea';

interface InputFieldWithTitleProps {
  description?: string;
  title?: string;
  id?: string;
  required?: boolean;
  subtitle?: string;
  containerClassName?: string;
  type: string;
  onChange: (e: BaseSyntheticEvent) => void;
  images?: string[];
  inputProps: { accept?: string[]; multiple: boolean };
  removeImgCallback?: (url: string) => void;
}

export const InputFieldWithTitle = ({
  title,
  onChange,
  required,
  id,
  containerClassName,
  subtitle,
  type,
  images,
  inputProps,
  removeImgCallback
}: InputFieldWithTitleProps) => {
  return (
    <>
      <div className={`my-5 w-full ${containerClassName ?? ''}`}>
        <TitleRequired id={id} title={title} required={required} />

        <div className="my-3 flex w-full items-center rounded-lg shadow shadow-slate-400">
          <TextField required={required} onChange={onChange} type={type} className="w-full" inputProps={inputProps} />
        </div>
        <p className="label-text-xs border-b text-right">{subtitle}</p>
        {images && (
          <div className="mt-5 flex justify-center gap-2">
            {images.map((img: string) => (
              <div key={img}>
                {removeImgCallback && (
                  <button
                    className={'rounded-full bg-red-500 px-2 font-bold text-white hover:cursor-pointer'}
                    onClick={() => removeImgCallback(img)}
                  >
                    x
                  </button>
                )}
                <ImageIdea title='img' url={img} width={200} height={150} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
export default InputFieldWithTitle;
