import { type ReactElement } from 'react';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faEye, faComment, faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import { faTrophy } from '@fortawesome/free-solid-svg-icons';
import { faCalendarDays } from '@fortawesome/free-regular-svg-icons';
import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';

interface ProgressBarCardProps {
  image?: string;
  title: string;
  cardTitle: string;
  progressBar: string;
  children?: ReactElement | ReactElement[];
  icon?: IconProp;
  ideasNum: string;
  viewNum: string;
  commentNumb: string;
  likeNumb: string;
}
export const ProgressBarCard = ({
  image,
  title,
  progressBar,
  cardTitle,
  children,
  icon,
  ideasNum,
  viewNum,
  commentNumb,
  likeNumb
}: ProgressBarCardProps) => {
  return (
    <>
      <div className="w-full">
        <h3>{title}</h3>
        <div className="mt-10 flex w-full flex-1 flex-col rounded-lg shadow-2xl shadow-gray-300 ">
          <div className="flex flex-1 flex-row border-b-2 border-solid border-primary">
            <div className="w-full">
              <div className="z-2 absolute m-3 border-[1px] border-solid border-white bg-primary p-3 text-white  ">
                <FontAwesomeIcon icon={faTrophy as IconProp} size="xl" />
              </div>
              {image && <Image src={image} alt="Content Image" width={560} height={219} className="rounded-tl-lg" />}
            </div>
            <div className="w-full px-5">
              <h3 className="mt-2 flex flex-col text-secondary">{cardTitle}</h3>
              <p className="mt-10 flex pl-2 text-primary ">{progressBar}</p>
              <div className="rounded-md bg-primary text-primary">a</div>
              <div className="mt-5 flex flex-row justify-between gap-2 px-4">
                <div className="flex flex-row items-center gap-2 pb-5 text-primary">
                  <FontAwesomeIcon icon={faCalendarDays as IconProp} size="xs" />
                  <p>Concurso Finalizado</p>
                </div>
                <div className="pr-20 text-primary">
                  <p>Inicio, Final</p>
                  <div className="flex flex-row gap-3">
                    <p>
                      <FontAwesomeIcon icon={faCircle as IconProp} />
                    </p>
                    <p>
                      <FontAwesomeIcon icon={faChevronRight as IconProp} />
                    </p>
                    <p>
                      <FontAwesomeIcon icon={faCircle as IconProp} />
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mx-4 flex h-[4rem] flex-row items-center justify-between">
            <div className="flex flex-row items-center">
              {icon && <FontAwesomeIcon icon={icon} size="xs" />}
              <p className="mx-3">Ideas</p>
              {ideasNum}
              <div className="ml-4 flex items-center gap-2 border-l-[1px] border-solid border-black pl-4">
                <FontAwesomeIcon icon={faEye as IconProp} size="xs" />
                {viewNum}
                <FontAwesomeIcon icon={faComment as IconProp} size="xs" />
                {commentNumb}
                <FontAwesomeIcon icon={faThumbsUp as IconProp} size="xs" />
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
