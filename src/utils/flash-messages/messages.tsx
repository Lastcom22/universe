import { IconButton, Stack, Collapse } from '@mui/material';
import { Alert, type AlertColor } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';

type FlashMessageProps = {
  severity: AlertColor;
  title: string;
  open: boolean;
};

const FlashMessage = ({ severity, title, open }: FlashMessageProps) => {

    const [openFlash, setOpenFlash] = useState<boolean>(open)

  return (
    <Stack sx={{ width: '100%', mb: 2 }} spacing={2}>
      <Collapse in={openFlash}>
        <Alert
          action={
            <IconButton aria-label="close" color="inherit" size="small"  onClick={() => {setOpenFlash(false)}}>
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
          severity={severity}
        >
          {title}
        </Alert>
      </Collapse>
    </Stack>
  );
};

export default FlashMessage;
