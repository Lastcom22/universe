/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { LifeCycle } from '@prisma/client';
import NameWithInitial from '../NameWithInitial';
import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

const CardSummaryIdeas = ({
  icon,
  numElements,
  numIdeas,
  text,
  textSecondary,
  textSecondaryLeft,
  hasInfoPercent,
  numPercent,
  textPercent,
}: {
  icon: IconProp;
  numElements?: number;
  numIdeas?: number;
  text?: string;
  textSecondary?: string;
  textSecondaryLeft: boolean;
  hasInfoPercent: boolean;
  numPercent?: number;
  textPercent?: string;
}) => {
  const t = useTranslations('ExpertArea');

  return (
    <div className="m-1 flex w-1/4 flex-row rounded border bg-white py-3 shadow-md">
      <div className="m-3">
        <p className="my-1">
          <b>
            <FontAwesomeIcon icon={icon} size="sm" className='mr-1'/>
            {numElements}
          </b>
          {textSecondaryLeft && <span className="text-primary"> {textSecondary} </span>}
          <span className="m-1">{text}</span>
          {numIdeas}
          {!textSecondaryLeft && <span className="text-primary"> {textSecondary} </span>}
        </p>

        {hasInfoPercent && <p className="text-xs text-primary">{numPercent}% {textPercent}</p>}
      </div>
    </div>
  );
};

CardSummaryIdeas.displayName = 'CardSummaryIdeas';

export default CardSummaryIdeas;
