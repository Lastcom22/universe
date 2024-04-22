// Ejemplo de componente CircularButton.jsx

import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { Tooltip } from '@mui/material';
import React, { type MouseEventHandler } from 'react';

interface PropsButtonCircle {
    icon?: IconProp;
    active?: boolean;
    onClick?: MouseEventHandler<HTMLButtonElement>;
    tooltip?: string;
  }
  

const CircularButton = ({ tooltip, onClick}: PropsButtonCircle) => {
  return (
    <Tooltip title={tooltip ? tooltip : null} arrow placement="left-start">
    <button
      className="bg-secondary hover:shadow-lg hover:shadow-secondary text-white rounded-full p-3"
      onClick={onClick}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
        />
      </svg>
    </button>
    </Tooltip>
  );
};

export default CircularButton;
