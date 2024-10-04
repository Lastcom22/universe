import { type ReactElement } from 'react';
import Image from 'next/image';

interface ImageWithColsProps {
  image?: string;
  children?: ReactElement | ReactElement[];
  subtitle: string;
}
export const ImageWithCols = ({ image, subtitle, children }: ImageWithColsProps) => {
  return (
    <>
      <div className=" flex w-full flex-col items-center ">
        <div className="pt-5">
          {image && <Image src={image} alt="Content Image" width={560} height={219} className="flex items-center" />}
        </div>
        <div className="mb-5 flex w-full flex-row justify-center pt-10">{subtitle}</div>
        <div>{children}</div>
      </div>
    </>
  );
};

export default ImageWithCols;
