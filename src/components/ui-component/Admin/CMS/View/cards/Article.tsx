/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { CardActionArea, CardMedia } from '@mui/material';
import type { Language, PagesCollectionItems, PageCollectionItemAttachment, PageItemToTranslation } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faNewspaper } from '@fortawesome/free-solid-svg-icons';
import parse from 'html-react-parser';
import Link from 'next/link';

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemArticle = ({ page: item, languageId, slug }: { page: props; languageId: string, slug: string }) => {

  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];


  return (
    <div>
      <Link href={`/${slug}/${item.id}`} target={item.openNewPage ? "_blank" : '_parent'}>
        <Card sx={{ width: 215, height: 300 }} className="my-8 h-72">
          <CardActionArea>
            <div className="flex h-full items-center justify-center">
              <div className="border-solid-1 absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border hover:border-2">
                <FontAwesomeIcon icon={faNewspaper as IconProp} size="lg" />
              </div>
              <div style={{ height: 370 }}>
                <CardMedia component="img" image={item.image ?? '/assets/images/FileDefault.jpg'} alt="green iguana" className="object-cover" />

              </div>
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

export default ViewItemArticle;
