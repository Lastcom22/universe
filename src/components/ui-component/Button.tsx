import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type MouseEventHandler } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

interface Props {
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  classButton?: string;
  iconLeft?: IconProp;
  iconRight?: IconProp;
}

const Button = ({ label, primary, disabled, onClick, iconLeft, iconRight, classButton }: Props) => {
  return (
    <button
      className={`
		${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
			${disabled ? 'hover:bg-slate-300' : primary ? 'hover:bg-accent-primary' : 'bg-accent-secondary'}
			${classButton ?? ''}
			 rounded px-3 py-2  text-xs font-normal shadow-md shadow-slate-600
		`}
      onClick={onClick}
    >
      <span className="mr-2"> {iconLeft && <FontAwesomeIcon icon={iconLeft} />} </span>
      {label}
      <span className="ml-2"> {iconRight && <FontAwesomeIcon icon={iconRight} />} </span>
    </button>
  );
};

export default Button;
