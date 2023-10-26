/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { CardActionArea } from '@mui/material';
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

const ViewItemVideo = ({ page: item, languageId, slug }: { page: props; languageId: string; slug: string }) => {
  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  const video = obtenerIDDeYouTube(info?.url ?? '')
  return (
    <div>
      <Link href={`/${slug}/${item.id}`} target={item.openNewPage ? '_blank' : '_parent'}>
        <Card sx={{ width: 215, height: 300 }} className="my-8">
          <CardActionArea>
            <div className="flex h-full items-center justify-center">
              <div className="border-solid-1 absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border hover:border-2">
                <FontAwesomeIcon icon={faVideo as IconProp} size="lg" onClick={() => console.log('ddd')} />
              </div>
              <iframe width="560" height="150" src={`https://www.youtube.com/embed/${video ?? ''}`} frameBorder="0" allowFullScreen></iframe>
            </div>
            <CardContent className="z-10 bg-zinc-50">
              <Typography gutterBottom variant="h6" component="div">
                {parse(info?.title ?? '')}
              </Typography>
              <div>
                <Typography className="line-clamp-2 overflow-hidden text-2xl leading-7">{parse(info?.body ?? '')}</Typography>
              </div>
            </CardContent>
          </CardActionArea>
        </Card>
      </Link>
    </div>
  );
};

export default ViewItemVideo;
