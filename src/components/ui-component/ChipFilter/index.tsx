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
        <Chip style={{ backgroundColor: '#008489', color: 'white' }} label={label} onDelete={() => onDelete?.()} />
      </>
    );
  } else {
    return (
      <>
        <Chip
          sx={{
            '& .MuiChip-label': {
              display: 'block',
              whiteSpace: 'normal'
            },
            backgroundColor: '#ffffff'
          }}
          label={label}
          onClick={() => onClick?.()}
        />
      </>
    );
  }
};
export default ChipFilter;
