import { type MouseEventHandler } from 'react';

interface Props {
  label: string;
  disabled?: boolean;
  primary?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

const Button = ({ label, primary, disabled, onClick }: Props) => {
  return (
    <button
      disabled={disabled}
      className={`
		${disabled ? 'bg-slate-300' : primary ? 'bg-primary' : 'bg-secondary'} 
		${disabled ? 'hover:bg-slate-300' : primary ? 'hover:bg-accent-primary' : 'bg-accent-secondary'}
		rounded px-3 py-2 text-xs  font-normal text-white shadow-md shadow-slate-600
	`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};

export default Button;
