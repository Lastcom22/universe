import { TextField } from '@mui/material';
import { useRef, type BaseSyntheticEvent } from 'react';
import TitleRequired from '../TitleRequired';
import Image from 'next/image';
import ModalConfirmationDelete from '../ModalConfirmationDelete';
import React from 'react';

interface InputFieldWithTitleProps {
  description?: string;
  label?: string;
  id: string;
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
  label,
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

    const [open, setOpen] = React.useState(false);
    const [image, setImage] = React.useState('');

    const dialogRef = useRef();

    const openModal = (img: string) => {
        setOpen(true)
        setImage(img)
    }

    const handleClose = () => {
        setOpen(false);
        setImage('')
    }

    const deleteImage = () => {
        //removeImgCallback(img)
        setImage('')
        setOpen(false);
    }

  return (
    <>
    <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={deleteImage}
        messageDialog={'hola'}
        textButton={'hhh'}
    />
    <div className={`my-5 w-full ${containerClassName ?? ''}`}>
      <TitleRequired id={id} label={label} required={required} />

      <div className="my-3 flex w-full items-center rounded-lg bg-slate-100 shadow shadow-slate-400">
        <TextField required={required} onChange={onChange} type={type} className="w-full" inputProps={inputProps} />
      </div>
      <p className="border-b text-right text-[10px] text-primary">{subtitle}</p>
      {images && (
        <div className="mt-5 flex justify-center gap-2">
          {images.map((img: string) => (
            <div key={img}>
				{removeImgCallback && <button className={"rounded-full bg-red-500 hover:cursor-pointer px-2 font-bold text-white"} onClick={() => openModal(img)}>x</button>}
				<Image src={img} width={200} height={150} alt="" />
			</div>
          ))}
        </div>
      )}
    </div>
    </>
  );
};
export default InputFieldWithTitle;
