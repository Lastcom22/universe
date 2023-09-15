/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import withSnackbar from '@/hoc/withSnackbar';
import Radio from '@mui/material/Radio';
import CloseIcon from '@mui/icons-material/Close';
import { Divider, FormControlLabel, RadioGroup, Typography } from '@mui/material';
import InputText from '@/components/ui-component/InputText';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '../Button';

interface ModalComponentProps {
    open: boolean;
    onClose: () => void;
  }

  const ModalComponent = ({ open, onClose }: ModalComponentProps) => {

  const handleClose = () => {
    onClose(); 
  };


  return (
    <div>
    <Dialog 
     open={open}
     onClose={handleClose} 
     maxWidth="sm" 
     fullWidth
     disablePortal
     >
      <DialogTitle>
      
        <div className="flex justify-between items-center">
          <span>Reportar como contenido duplicado</span>

          <IconButton edge="end" color="inherit" onClick={handleClose} aria-label="close">
            <CloseIcon />
          </IconButton>
        </div>
      </DialogTitle>
      <DialogContent className='w-full'>
        <h5 style={{color: '#008489'}}>Indícanos la idea principal</h5>
        <div className="flex gap-0 w-full">
          <InputText
            className="my-0 p-3"
            containerClassName="my-0 flex-1"
            type="search"
            placeholder="Search Idea"
            id="search-idea-input"
          />
          <IconButton className="mr-8" onClick={() => console.log('lolo')}>
            <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} size="xs" />{' '}
          </IconButton>
        </div>
        <Divider />
        <div>
            <h4 style={{color: '#008489'}}>Selecciona una de las ideas sugeridas: </h4>
            <RadioGroup
          aria-label="ideas"
          name="ideas"
        >
          <FormControlLabel
            value="idea1"
            control={<Radio />}
            label={
                <Typography style={{ color: '#cc5734' }}>
                <a href="#">Idea 2</a>
                <OpenInNewIcon style={{ marginLeft: '4px', color: 'black', fontSize: 15, verticalAlign: 'middle' }} /> 
              </Typography>
            }
          />
          <FormControlLabel
            value="idea2"
            control={<Radio />}
            label="Idea 2"
          />
          <FormControlLabel
            value="idea3"
            control={<Radio />}
            label="Idea 3"
          />
        </RadioGroup>
        </div>
        <Divider />
        <div className='flex justify-between'>
            <h1></h1>
            <Button label='Enviar' classButton='mt-5' primary={true} />
        </div>
      </DialogContent>
    </Dialog>
    </div>
  );
  
};

export default withSnackbar(ModalComponent);
