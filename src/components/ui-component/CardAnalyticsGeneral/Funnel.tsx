/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { type ReactElement } from 'react';
import CircleWithNumber from './CircleInfo';
import { Tooltip } from '@mui/material';
import ArrowCircleRightIcon from '@mui/icons-material/ArrowCircleRight';
import { useTranslations } from 'next-intl';

type props = {
  children?: ReactElement;
  height?: string;
  number?: number;
  width: string;
  colorCircule: string;
  day?: number;
};

const TrapezoidDiv = ({ children, height, width, colorCircule, day, number }: props) => {
  const divStyle: React.CSSProperties = {
    height: height,
    clipPath: 'polygon(0 0, 100% 0%, 94% 100%, 6% 100%)',
    background: '#f5f5f5',
    padding: '25px'
  };
  const divStyleBorder: React.CSSProperties = {
    width: width,
    clipPath: 'polygon(0 0, 100% 0%, 94% 100%, 6% 100%)',
    margin: 'auto',
    background: '#e5e5e5',
    border: '10px solid #e5e5e5',
    borderRadius: '10px'
  };

  const t = useTranslations('Analytics.FunnelInnovation');

  return (
    <div className="flex justify-center">
      <div>
        <CircleWithNumber backgroundColor={colorCircule} number={number ?? 0} text="Ideas" />
      </div>
      <div style={divStyleBorder} className="md:w-1/2">
        <div style={divStyle}>{children}</div>
      </div>

      {day !== undefined && (
        <Tooltip title={t('descArrowTime')} placement="top-end" arrow>
          <div className="hidden text-gray-400 md:block lg:mt-16 ">
            <ArrowCircleRightIcon />
            <h5>
              {isNaN(day) ? 0 : day} {t('day')}
            </h5>
          </div>
        </Tooltip>
      )}
    </div>
  );
};

export default TrapezoidDiv;
