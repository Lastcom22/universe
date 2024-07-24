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
import Link from 'next/link';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import { replaceHtmlEntities } from '@/utils/replaceHtmlEntities';
import { stripHtml } from '@/pages/admin/ideas';

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemLink = ({ page: item, languageId }: { page: props; languageId: string }) => {

  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  const cleanTitle = replaceHtmlEntities(stripHtml(info?.title ?? ''));
  const cleanText = replaceHtmlEntities(stripHtml(info?.body ?? ''));

  return (
    <div className='hover:shadow-2xl'>
      <Link href={info?.url ?? ''} target={item.openNewPage ? "_blank" : '_parent'}>
        <Card className="my-8 h-80 hover:bg-white">
          <CardActionArea>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="border-solid-1 absolute left-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 hover:scale-105">
                <FontAwesomeIcon icon={faLink as IconProp} size="sm" />
              </div>
              <CardMedia component="img" image={item.image || '/assets/images/cms_file.png'} alt="green error" className="object-cover hover:bg-white w-full h-40" />
              <CardContent className="z-10 hover:bg-white max-h-fit">
                <Typography gutterBottom variant="h6" component="div" className='hover:bg-white line-clamp-1 overflow-hidden quill-content'>
                  {cleanTitle}
                </Typography>
                <HTMLEllipsis unsafeHTML={cleanText ?? ''} maxLine={5} ellipsis="..." basedOn="letters" className="line-clamp-4 overflow-hidden text-gray-500 text-sm leading-5 quill-content" />
              </CardContent>
            </div>
          </CardActionArea>
        </Card>
      </Link>
    </div>
  );
};

export default ViewItemLink;
