import React, { ReactElement } from 'react';
import Image from 'next/image';
import Button from '../Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from "@fortawesome/fontawesome-svg-core"

interface ProgressBarCardProps {
  image?: string;
  title: string;
  title2: string;
  bar: string;
  children?: ReactElement | ReactElement[]
  icon?: IconProp
}
export const ProgressBarCard = ({ image, title, bar, title2,children,icon}: ProgressBarCardProps) => {
  return (
    <>
      <div className="w-full">
        <h3>{title}</h3>
        <div className="mt-10 flex w-full flex-1 flex-col rounded-lg shadow-2xl shadow-gray-300">
          <div className="flex flex-1 flex-row border-b-2 border-solid border-primary">
            {image && <Image src={image} alt="Content Image" width={626} height={219} />}
            <div>
              <h3 className="mt-2 flex flex-col pl-2 text-red-500">{title2}</h3>
              {bar}
            </div>
          </div>
          <div className="flex flex-row justify-between h-[4rem] items-center mx-4">
            <div>
              {icon && <FontAwesomeIcon icon={icon} size="xl"/>} 
              idea
              </div>
            <div>{children}</div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ProgressBarCard;
