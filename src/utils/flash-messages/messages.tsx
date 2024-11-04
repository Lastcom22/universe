import React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { Collapse } from '@mui/material';

interface FlashMessageProps {
  message: string;
  severity?: 'error' | 'warning' | 'info' | 'success';
  open: boolean;
  onClose: () => void;
  variant?: 'snackbar' | 'collapse';
}

const FlashMessage = ({ message, severity = 'error', open, onClose, variant = 'snackbar' }: FlashMessageProps) => {
  return variant === 'collapse' ? (
    <Snackbar open={open} autoHideDuration={6000} onClose={onClose}>
      <Alert onClose={onClose} severity={severity} sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  ) : (
    <Collapse in={open}>
      <Alert onClose={onClose} severity={severity} sx={{ width: '100%', mb: 2 }}>
        {message}
      </Alert>
    </Collapse>
  );
};

export default FlashMessage;
