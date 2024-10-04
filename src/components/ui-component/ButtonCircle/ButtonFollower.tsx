import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { MouseEventHandler } from 'react';
import { Tooltip } from '@mui/material';

interface PropsButtonCircle {
  icon: IconProp;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onlyOnceClick: boolean;
  tooltip?: string;
}

const ButtonCircleFollower = ({ icon, active, onClick, onlyOnceClick, tooltip }: PropsButtonCircle) => {
  return (
    <Tooltip title={tooltip ? tooltip : null} arrow placement="left-start">
      <button
        className={`${
          active ? 'bg-primary text-white' : 'bg-white text-secondary'
        } m-1 flex h-8 w-8  items-center justify-center  rounded-full shadow-md hover:bg-secondary hover:text-white max-sm:px-4`}
        onClick={onlyOnceClick && active ? () => false : onClick}
      >
        <FontAwesomeIcon icon={icon} size="sm" />
      </button>
    </Tooltip>
  );
};

export default ButtonCircleFollower;
