import { Chip } from '@mui/material';

type props = {
  label: string;
  onDelete?: (val?: string) => void;
  active: boolean;
  onClick?: (val?: string) => void;
};

const ChipFilter = ({ label, active, onClick, onDelete }: props) => {
  if (active) {
    return (
      <>
        <Chip className='bg-primaryDark text-white' label={label} onDelete={() => onDelete?.()} />
      </>
    );
  } else {
    return (
      <>
        <Chip
          className='bg-white'
          label={label}
          onClick={() => onClick?.()}
        />
      </>
    );
  }
};
export default ChipFilter;
