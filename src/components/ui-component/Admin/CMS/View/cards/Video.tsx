/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import Card from '@mui/material/Card';
import { CardActionArea } from '@mui/material';
import React, { useState } from 'react';
import Player from 'react-player';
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
  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  return (
    <div className="hover:shadow-2xl">
      <Card className="my-8 h-80">
        <CardActionArea>
          <div className="flex h-full items-center justify-center">
            <div className="border-solid-1 absolute left-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border-2">
              <FontAwesomeIcon onClick={handleClickOpen} icon={faVideo as IconProp} size="sm" />
            </div>
          </div>
          <div style={{ cursor: 'pointer' }} onClick={handleClickOpen}>
            <Player url={info?.url ?? ''} onClick={null} pip={true} controls={false} width={'100%'} height={170} light={true}></Player>
          </div>
          <Link href={`/${slug}/${item.id}`} target={item.openNewPage ? '_blank' : '_parent'}>
            <CardContent className="z-10">
              <Typography gutterBottom variant="h6" component="div" className="quill-content line-clamp-1 overflow-hidden">
                {parse(info?.title ?? '')}
              </Typography>
              <div>
                <Typography className="quill-content line-clamp-5 overflow-hidden text-2xl leading-4">{parse(info?.body ?? '')}</Typography>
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
              <Player url={info?.url ?? ''} width={500} height={350} controls={true}></Player>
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
