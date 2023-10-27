import { IconButton, Stack, Collapse } from '@mui/material';
import { Alert, type AlertColor } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';

type FlashMessageProps = {
  severity: AlertColor;
  title: string;
  open: boolean;
  setOpenFlash?: (open: boolean) => void;
};

const FlashMessage = ({ severity, title, open, setOpenFlash }: FlashMessageProps) => {
  const [openunde, setOpenUnde] = useState(true);

  return (
    <Stack sx={{ width: '100%', mb: 2 }} spacing={2}>
      {setOpenFlash === undefined ? (
        <Collapse in={openunde}>
          <Alert
            action={
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={() => {
                  setOpenUnde(false);
                }}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            }
            severity={severity}
          >
            {title}
          </Alert>
        </Collapse>
      ) : (
        <Collapse in={open}>
          <Alert
            action={
              <IconButton
                aria-label="close"
                color="inherit"
                size="small"
                onClick={() => {
                  setOpenFlash(false);
                }}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            }
            severity={severity}
          >
            {title}
          </Alert>
        </Collapse>
      )}
    </Stack>
  );
};

export default FlashMessage;
