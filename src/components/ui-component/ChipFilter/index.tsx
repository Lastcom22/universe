import { env } from '@/env.mjs';
import { pickColorBasedOnBackground } from '@/utils/color';
import { Chip } from '@mui/material';

type props = {
  label: string;
  onDelete?: (val?: string) => void;
  active: boolean;
  onClick?: (val?: string) => void;
};

const ChipFilter = ({ label, active, onClick, onDelete }: props) => {
  const colorText = pickColorBasedOnBackground(env.NEXT_PUBLIC_PRIMARY, '#000', '#fff');

  if (active) {
    return (
      <>
        <Chip
          className="bg-primary"
          sx={{
            '& .MuiChip-deleteIcon': {
              color: colorText
            },
            color: colorText
          }}
          label={label}
          onDelete={() => onDelete?.()}
        />
      </>
    );
  } else {
    return (
      <>
        <Chip className="bg-white" label={label} onClick={() => onClick?.()} />
      </>
    );
  }
};
export default ChipFilter;
