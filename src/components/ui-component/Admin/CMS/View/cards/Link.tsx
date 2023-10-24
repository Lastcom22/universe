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
import { faLink } from '@fortawesome/free-solid-svg-icons';
import parse from 'html-react-parser';
import Link from 'next/link';

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemLink = ({ page: item, languageId }: { page: props; languageId: string }) => {

  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  console.log(info)
  return (
    <div>
      <Link href={info?.url ?? ''} target={item.openNewPage ? "_blank": '_parent'}>
        <Card sx={{ maxWidth: 245 }} className="my-8">
          <CardActionArea>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="border-solid-1 absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border hover:border-2">
                <FontAwesomeIcon icon={faLink as IconProp} size="lg" onClick={() => console.log('ddd')} />
              </div>
              <CardMedia component="img" image={item.image ?? '/assets/images/FileDefault.jpg'} alt="green iguana" />
              <CardContent className="z-10 mt-[-23px] bg-zinc-50">
                <Typography gutterBottom variant="h6" component="div">
                  {parse(info?.title ?? '')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {parse(info?.body ?? '')}
                </Typography>
              </CardContent>
            </div>
          </CardActionArea>
        </Card>
      </Link>
    </div>
  );
};

export default ViewItemLink;
