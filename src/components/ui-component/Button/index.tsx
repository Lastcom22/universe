import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type MouseEventHandler } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { pickColorBasedOnBackground } from '@/utils/color';

interface Props {
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  classButton?: string;
  classSize?: string;
  iconLeft?: IconProp;
  iconRight?: IconProp;
  type?: 'submit' | 'reset' | 'button' | undefined;
  whiteBtn?: boolean;
}

const Button = ({ label, primary, disabled, onClick, iconLeft, iconRight, classButton, classSize, type, whiteBtn }: Props) => {
  return (
    <button
      className={`
	${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
	${disabled ? 'hover:bg-slate-300' : primary ? 'hover:bg-accent-primary' : 'bg-accent-secondary'}
	${classButton ?? ''}
	${classSize ?? 'px-3 py-2'}
  rounded text-xs font-normal shadow-md shadow-slate-600
	`}
      style={{color: pickColorBasedOnBackground(primary ? '#00AFB5'  : '#CE3E13' )}}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="mr-2"> {iconLeft && <FontAwesomeIcon icon={iconLeft} />} </span>
      {label}
      <span className="ml-2"> {iconRight && <FontAwesomeIcon icon={iconRight} />} </span>
    </button>
  );
};

export default Button;
