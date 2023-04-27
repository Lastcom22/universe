import { useState } from 'react';
import { Snackbar, Alert, type AlertColor } from '@mui/material';

export type WithSnackbarProps = {
  toggleToast: (msg: string, severity?: AlertColor) => void;
};

const withSnackbar =
  <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, "toggleToast">> =>
  ({...props}: Omit<P, "toggleToast">) => {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [severity, setSeverity] = useState<AlertColor>('error');

    const toggleToast = (msg: string, sev?: AlertColor) => {
      setSeverity(sev ?? 'error');
      setMessage(msg);
      setOpen(true)
    };

    return (
      <>
        <WrappedComponent {...props as P} toggleToast={toggleToast} />
        <Snackbar
          open={open}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          onClose={() => setOpen(false)}
        >
          <Alert onClose={() => setOpen(false)} severity={severity} sx={{ width: '100%' }}>
            {message}
          </Alert>
        </Snackbar>
      </>
    );
  };

export default withSnackbar;
