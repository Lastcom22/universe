import React from 'react';
import Image from 'next/image';

interface ParagraphImgProps {
  text: string;
  imageUp?: string;
  imageDown?: string;
}

export const ParagraphImg = ({ text, imageDown, imageUp }: ParagraphImgProps) => {
  return (
    <>
      <div className='w-full pt-5'>
        {imageUp && <Image src={imageUp} alt="Content Image" width={560} height={219} className="w-full pb-5" />}
        <p>{text}</p>
        {imageDown && <Image src={imageDown} alt="Content Image" width={560} height={219} className="w-full pt-5" />}
      </div>
    </>
  );
};

export default ParagraphImg;
