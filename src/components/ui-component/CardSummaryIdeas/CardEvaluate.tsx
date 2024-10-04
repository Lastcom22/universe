import React, { type MouseEventHandler } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '../Button';

const CardEvaluate = ({
  icon,
  textDes,
  texBtn,
  num,
  onClick,
  iconBtn
}: {
  icon: IconProp;
  num: number;
  iconBtn: IconProp;
  textDes: string;
  texBtn: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}) => {
  return (
    <div className="m-1 flex w-1/4 flex-row  rounded border bg-white py-3 shadow-md max-sm:w-full">
      <div className="m-3">
        <p className="my-1">
          <b>
            <FontAwesomeIcon icon={icon} size="lg" className="mr-1" />
            {num && <span className="text-lg text-black"> {num} </span>}
          </b>
          {textDes && <div className="text-lg text-secondary"> {textDes} </div>}
        </p>
        <div className="flex justify-end">
          <Button onClick={onClick} iconRight={iconBtn} label={texBtn} />
        </div>
      </div>
    </div>
  );
};

CardEvaluate.displayName = 'CardEvaluate';

export default CardEvaluate;
