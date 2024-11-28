import { Dialog, DialogActions, DialogTitle, DialogContent, DialogContentText, Button } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClose } from '@fortawesome/free-solid-svg-icons';
import React, { forwardRef } from 'react';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

export interface ModalConfirmationDeleteProps {
  messageDialog: string;
  textButton: string;
  open?: boolean;
  closeModal: () => void;
  onConfirm: () => void;
}

const ModalConfirmationDelete = forwardRef(({ messageDialog, open, closeModal, textButton, onConfirm }: ModalConfirmationDeleteProps) => {
  return (
    <>
      <Dialog open={!!open} onClose={closeModal} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
        <DialogTitle>
          <button className="flex justify-end" onClick={() => closeModal()}>
            <FontAwesomeIcon
              icon={faClose as IconProp}
              size="xs"
            />
          </button>
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">{messageDialog}</DialogContentText>
        </DialogContent>
        <DialogActions className="p-4">
          <Button onClick={() => onConfirm()}>{textButton} </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});
ModalConfirmationDelete.displayName = 'ModalConfirmationDelete';

export default ModalConfirmationDelete;
