import React, { ReactElement } from 'react';
import Image from 'next/image';
import Button from '../Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from "@fortawesome/fontawesome-svg-core"
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import { faTrophy } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
interface ProgressBarCardProps {
  image?: string;
  title: string;
  title2: string;
  bar: string;
  children?: ReactElement | ReactElement[];
  icon?: IconProp;
  ideasNum: string;
  viewNum: string;
  commentNumb: string;
  likeNumb: string;
}
export const ProgressBarCard = ({ image, title, bar, title2,children,icon,ideasNum,viewNum,commentNumb,likeNumb,}: ProgressBarCardProps) => {
  return (
    <>
      <div className="w-full">
        <h3>{title}</h3>
        <div className="mt-10 flex w-full flex-1 flex-col rounded-lg shadow-2xl shadow-gray-300">
          <div className="flex flex-1 flex-row border-b-2 border-solid border-primary">
          <div className='absolute p-3 m-3 z-2 bg-primary text-white border-[1px] border-solid border-white '><FontAwesomeIcon icon={faTrophy} size="xl"/></div>
            {image && <Image src={image} alt="Content Image" width={560} height={219} />}
            <div>
              <h3 className="mt-2 flex flex-col pl-2 text-secondary">{title2}</h3>
              <p className='mt-10 pl-2 text-primary flex flex-col'>{bar}</p>
              <div className='w-full bg-primary rounded-md text-primary'> a</div>
              <div className='ml-2 mt-5 flex flex-col'><FontAwesomeIcon icon={faCalendarDays} size="xs"/></div> 
              <p className='flex flex-col'>asdasd Finalizado</p>
              
            </div>
          </div>
          <div className="flex flex-row justify-between h-[4rem] items-center mx-4">
            <div className='flex flex-row items-center'>
              {icon && <FontAwesomeIcon icon={icon} size="xs"/>}
              <p className='mx-3'>Ideas</p>
              {ideasNum}
              <div className='border-l-[1px] border-solid border-black pl-4 ml-4 flex gap-2 items-center'>
                <FontAwesomeIcon icon={faEye} size="xs"/>
                {viewNum}
                <FontAwesomeIcon icon={faComment} size="xs"/>
                {commentNumb}
                <FontAwesomeIcon icon={faThumbsUp} size="xs"/>
                {likeNumb}
              </div>
            </div>
            <div>{children}</div>
          </div>
        </div>
      </div>
    </>
  );
};
export default ProgressBarCard;
