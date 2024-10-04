import React from 'react';
import HelpRoundedIcon from '@mui/icons-material/HelpRounded';
import Tooltip from '@mui/material/Tooltip';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

type props = {
  icon?: boolean;
  title?: string;
  counter: number;
  info?: string;
  tooltip?: string;
  link?: string;
  textLink?: string;
  url?: string;
};

const CardGeneral = ({ icon, info, counter, url, title, tooltip, link, textLink }: props) => {
  return (
    <div className="rounded-lg border border-gray-300 bg-white p-4">
      <h5 className="text-lg font-medium">
        {title}
        {icon && (
          <Tooltip title={tooltip} placement="top-end" arrow>
            <HelpRoundedIcon className="text-lg text-gray-500" />
          </Tooltip>
        )}
      </h5>
      <h1 className={`mb-4 mt-2 text-5xl ${counter === 0 ? 'text-gray-400' : ''}`}>{counter}</h1>
      {link ? (
        <h6 className="text-sm font-thin text-gray-500">
          {info}
          <a href={url ?? '#'} className="text-blue-500 underline hover:cursor-pointer">
            {textLink} <ArrowForwardIosIcon fontSize="inherit" />
          </a>
        </h6>
      ) : (
        <h6 className="text-sm font-thin text-gray-500">{info}</h6>
      )}
    </div>
  );
};

export default CardGeneral;
