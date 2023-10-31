/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import React, { useState } from 'react';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { CardActionArea, CardMedia, Grid } from '@mui/material';
import type { Language, PagesCollectionItems, PageCollectionItemAttachment, PageItemToTranslation } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faNewspaper } from '@fortawesome/free-solid-svg-icons';
import parse from 'html-react-parser';
import Image from 'next/image';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2)
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1)
  }
}));

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemModal = ({ page: item, languageId }: { page: props; languageId: string }) => {
  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  return (
    <div>
      <Card sx={{ width: 215, height: 300 }} className="my-8">
        <CardActionArea onClick={handleClickOpen}>
          <div className="flex h-full items-center justify-center">
            <div className="border-solid-1 absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border hover:border-2">
              <FontAwesomeIcon icon={faNewspaper as IconProp} size="lg" />
            </div>
            <CardMedia component="img" image={item.image ?? '/assets/images/FileDefault.jpg'} alt="green iguana" className="object-cover" />
          </div>
          <CardContent className="z-10 bg-zinc-50">
            <Typography gutterBottom variant="h6" component="div">
              {parse(info?.title ?? '')}
            </Typography>
          </CardContent>
        </CardActionArea>
      </Card>
      <BootstrapDialog onClose={handleClose} open={open}>
        <DialogTitle sx={{ m: 0, p: 2 }}>{parse(info?.title ?? '')}</DialogTitle>
        <IconButton
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500]
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Image src={item.image ?? ''} width={500} height={500} alt="Descripción de la imagen" className="mx-auto my-auto" />
            </Grid>
            <Grid item xs={6}>
              <Typography>{parse(info?.body ?? '')}</Typography>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button autoFocus onClick={handleClose}>
            close
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </div>
  );
};

export default ViewItemModal;
