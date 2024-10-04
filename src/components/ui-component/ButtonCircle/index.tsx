import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { MouseEventHandler } from 'react';

interface PropsButtonCircle {
  icon: IconProp;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onlyOnceClick: boolean;
  classActive?: string;
  ideaViewClass?: boolean;
  ideaCardClass: string;
}

const ButtonCircle = ({ icon, active, onClick, onlyOnceClick, classActive, ideaViewClass, ideaCardClass }: PropsButtonCircle) => {
  return (
    <button
      className={`${active ? 'text-primary' : `${ideaCardClass}`} ${
        classActive ?? ''
      } m-1 flex h-8 w-8 items-center justify-center rounded-full max-sm:px-4 ${ideaViewClass ? 'shadow-lg' : 'shadow-none'}`}
      onClick={onlyOnceClick && active ? () => false : onClick}
    >
      <FontAwesomeIcon icon={icon} size="sm" />
    </button>
  );
};

export default ButtonCircle;
