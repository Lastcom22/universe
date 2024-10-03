/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import React, { useState } from 'react';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import DialogActions from '@mui/material/DialogActions';
import CloseIcon from '@mui/icons-material/Close';
import { CardContent, Typography, IconButton, DialogContent, DialogTitle, Dialog } from '@mui/material/';
import { CardActionArea, CardMedia, Grid } from '@mui/material';
import type { Language, PagesCollectionItems, PageCollectionItemAttachment, PageItemToTranslation } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faNewspaper } from '@fortawesome/free-solid-svg-icons';
import parse from 'html-react-parser';
import Image from 'next/image';
import { env } from '@/env.mjs';
import { replaceHtmlEntities } from '@/utils/replaceHtmlEntities';
import { stripHtml } from '@/pages/admin/ideas';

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

const ViewItemModal = ({ page: item, languageId, isRepsol }: { page: props; languageId: string; isRepsol: boolean }) => {
  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  const cleanTitle = replaceHtmlEntities(stripHtml(info?.title ?? ''));
  return (
    <div className="hover:shadow-2xl">
      <Card className="my-8 h-80">
        <CardActionArea onClick={handleClickOpen}>
          <div className="flex items-center justify-center">
            <div className="border-solid-1 absolute left-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 hover:scale-105">
              <FontAwesomeIcon icon={faNewspaper as IconProp} size="sm" />
            </div>
            <CardMedia
              component="img"
              image={item.image || '/assets/images/cms_file.png'}
              alt="green error"
              className="h-40 w-full object-cover"
            />
          </div>
          <CardContent className="z-10">
            <Typography gutterBottom variant="h6" component="div" className={`quill-content line-clamp-3 overflow-hidden`}>
              {cleanTitle}
            </Typography>
          </CardContent>
        </CardActionArea>
      </Card>
      <BootstrapDialog onClose={handleClose} open={open}>
        <DialogTitle className="quill-content" sx={{ m: 0, p: 2, color: isRepsol ? '#ff6200' : env.NEXT_PUBLIC_SECONDARY }}>
          {parse(info?.title ?? '')}
        </DialogTitle>
        <IconButton
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Image
                src={item.image || '/assets/images/cms_file.png'}
                width={500}
                height={500}
                alt="Descripción de la imagen"
                className="mx-auto my-auto"
              />
            </Grid>
            <Grid item xs={6}>
              <Typography className="quill-content">{parse(info?.body ?? '')}</Typography>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button sx={{ color: env.NEXT_PUBLIC_SECONDARY }} autoFocus onClick={handleClose}>
            Cerrar
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </div>
  );
};

export default ViewItemModal;
