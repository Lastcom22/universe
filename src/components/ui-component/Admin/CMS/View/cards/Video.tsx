/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import Card from '@mui/material/Card';
import { CardActionArea } from '@mui/material';
import React, { useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import DialogActions from '@mui/material/DialogActions';
import { styled } from '@mui/material/styles';
import { CardContent, Typography, IconButton, DialogContent, DialogTitle, Dialog, Grid, Button } from '@mui/material/';
import type { Language, PagesCollectionItems, PageCollectionItemAttachment, PageItemToTranslation } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faVideo } from '@fortawesome/free-solid-svg-icons';
import parse from 'html-react-parser';
import Link from 'next/link';
import { obtenerIDDeYouTube } from '@/utils/FormatVideo/youtubeFormat';

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2)
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1)
  }
}));

const ViewItemVideo = ({ page: item, languageId, slug }: { page: props; languageId: string; slug: string }) => {
  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  const video = obtenerIDDeYouTube(info?.url ?? '');

  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };
  return (
    <div>
      <Card sx={{ width: 215, height: 300 }} className="my-8 h-72">
        <CardActionArea>
          <div className="flex h-full items-center justify-center">
            <div className="border-solid-1 absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border hover:border-2">
              <FontAwesomeIcon icon={faVideo as IconProp} size="lg" />
            </div>
            <div onClick={handleClickOpen} style={{ cursor: 'pointer' }}>
              <div className="video-container">
                <img src={`https://img.youtube.com/vi/${video ?? ''}/maxresdefault.jpg`} alt="Video Thumbnail" />
                <div className="play-button"></div>
              </div>
            </div>
          </div>
          <Link href={`/${slug}/${item.id}`} target={item.openNewPage ? '_blank' : '_parent'}>
            <CardContent className="z-10 bg-zinc-50">
              <Typography gutterBottom variant="h6" component="div">
                {parse(info?.title ?? '')}
              </Typography>
              <div>
                <Typography className="line-clamp-2 overflow-hidden text-2xl leading-7">{parse(info?.body ?? '')}</Typography>
              </div>
            </CardContent>
          </Link>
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
              <iframe
                onClick={handleClickOpen}
                width="470"
                height="350"
                src={`https://www.youtube.com/embed/${video ?? ''}`}
                frameBorder="0"
                allowFullScreen
              ></iframe>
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

export default ViewItemVideo;
