import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type ReactElement } from 'react';

interface ImageTextCompProps {
  icon?: IconProp;
  title: string;
  description: string;
  description2: string;
  image: string;
  children?: ReactElement | ReactElement[];
}

export const ImageTextComp = ({ icon, title, description, image, description2, children }: ImageTextCompProps) => {
  return (
    <>
      <div
        className={`
        flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 pr-4`}
      >
        <div className="m-4 flex flex-1">
          <Image src={image} alt="Content Image" width={537} height={242} />
        </div>
        <div className="flex-1">
          <div className="flex flex-row gap-4 pb-4 pt-10">
            {icon && <FontAwesomeIcon icon={icon} size="xl" />}
            <h3>{title}</h3>
          </div>
          <p>{description}</p>
          <p className="mb-3 py-3">{description2}</p>
          {children}
        </div>
      </div>
    </>
  );
};

export default ImageTextComp;
