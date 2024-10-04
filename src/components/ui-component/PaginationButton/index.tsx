import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

interface Props {
  label: string;
  icon: IconProp;
  onClick: () => void;
  iconStart?: boolean;
  iconEnd?: boolean;
  active?: boolean;
}

const PaginationButton = ({ label, icon, onClick, iconEnd, iconStart, active }: Props) => {
  return (
    <>
      <button onClick={onClick}>
        <div className={`${active ? 'bg-primary text-white' : 'text bg-white'} ml-2 rounded border px-2 py-2 text-sm`}>
          {iconStart && <FontAwesomeIcon icon={icon} size="xs" />}
          <span className="px-2">{label}</span>
          {iconEnd && <FontAwesomeIcon icon={icon} size="xs" />}
        </div>
      </button>
    </>
  );
};

export default PaginationButton;
