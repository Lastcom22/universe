import { ReactElement } from 'react';
import Image from 'next/image';
import { subtle } from 'crypto';

interface ImageWithColsProps {
  image?: string;
  children?: ReactElement | ReactElement[];
  subtitle: string;
}
export const ImageWithCols = ({ image, subtitle, children }: ImageWithColsProps) => {
  return (
    <>
      <div className=" flex w-full flex-col items-center ">
        <div className='pt-5'>{image && <Image src={image} alt="Content Image" width={560} height={219} className="flex items-center" />}</div>
        <div className="flex w-full justify-center flex-row pt-10 mb-5">{subtitle}</div>
        <div>{children}</div>
      </div>
    </>
  );
};

export default ImageWithCols;
