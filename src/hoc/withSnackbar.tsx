import { useState, useCallback } from 'react';
import { Snackbar, Alert, type AlertColor } from '@mui/material';

export type WithSnackbarProps = {
  toggleToast: (msg: string, severity?: AlertColor) => void;
};

const withSnackbar = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'toggleToast'>> => {
  const Component = ({ ...props }: Omit<P, 'toggleToast'>) => {
    const [state, setState] = useState<{ open: boolean; message: string; severity: AlertColor }>({
      open: false,
      message: '',
      severity: 'error'
    });

    const toggleToast = useCallback(
      () => (msg: string, sev?: AlertColor) => {
        setState({ open: true, message: msg, severity: sev ?? 'error' });
      },
      []
    );

    return (
      <>
        <WrappedComponent {...(props as P)} toggleToast={toggleToast} />
        <Snackbar
          open={state.open}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          onClose={() => setState((prev) => ({ ...prev, open: false }))}
        >
          <Alert onClose={() => setState((prev) => ({ ...prev, open: false }))} severity={state.severity} sx={{ width: '100%' }}>
            {state.message}
          </Alert>
        </Snackbar>
      </>
    );
  };
  Component.displayName = 'WithSnackbar';
  return Component;
};

export default withSnackbar;
