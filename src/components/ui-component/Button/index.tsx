import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type MouseEventHandler } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { env } from '@/env.mjs';
interface Props {
  label: string;
  primary?: boolean;
  white?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  classButton?: string;
  classSize?: string;
  iconLeft?: IconProp;
  iconRight?: IconProp;
  type?: 'submit' | 'reset' | 'button' | undefined;
}

const Button = ({ label, primary, white, disabled, onClick, iconLeft, iconRight, classButton, classSize, type }: Props) => {
  const istoUpperCase = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd';

  const displayText = istoUpperCase ? label.toUpperCase() : label;

  return (
    <button
      className={` hover:shadow-md ${primary ? 'hover:bg-primaryDark' : white ? 'hover:bg-slate-100' : 'hover:bg-secondaryDark'} 
	${disabled ? 'cursor-not-allowed bg-slate-300' : primary ? 'bg-primary' : white ? 'white' : 'bg-secondary'} 
	${disabled ? 'hover:bg-slate-300' : primary ? 'hover:bg-accent-primary' : 'bg-accent-secondary'}
	${classButton ?? ''}
	${classSize ?? 'px-3 py-2'}
  rounded text-xs font-normal shadow-md shadow-slate-400
	`}
      style={{ color: disabled || white ? '#000000' : '#ffffff' }}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="mr-2"> {iconLeft && <FontAwesomeIcon icon={iconLeft} />} </span>
      {displayText}
      <span className="ml-2"> {iconRight && <FontAwesomeIcon icon={iconRight} />} </span>
    </button>
  );
};

export default Button;
