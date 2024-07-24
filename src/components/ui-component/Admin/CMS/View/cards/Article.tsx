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
import Link from 'next/link';
import DOMPurify from 'dompurify';
import { replaceHtmlEntities } from '@/utils/replaceHtmlEntities';

const stripHtml = (html: string): string => {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
};

type Props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemArticle = ({ page: item, languageId, slug }: { page: Props; languageId: string; slug: string }) => {
  const info = item.translations.find((x) => x.langId === languageId) ?? item.translations[0];

  const cleanText = replaceHtmlEntities(stripHtml(info?.body ?? ''));

  const cleanTitle = replaceHtmlEntities(stripHtml(info?.title ?? ''));

  return (
    <div className='hover:shadow-2xl'>
      <Link href={`/${slug}/${item.id}`} target={item.openNewPage ? '_blank' : '_parent'}>
        <Card className="my-8 h-80">
          <CardActionArea className="bg-white">
            <div className="flex h-full items-center justify-center">
              <div className="border-solid-1 absolute left-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border">
                <FontAwesomeIcon icon={faNewspaper as IconProp} size="sm" />
              </div>
              <div>
                <CardMedia
                  component="img"
                  image={item.image || '/assets/images/cms_file.png'}
                  alt="green Article"
                  className="object-cover w-full h-40"
                />
              </div>
            </div>
            <CardContent className="z-10 hover:bg-white">
              <Typography gutterBottom variant="h6" component="div" className="line-clamp-1 overflow-hidden quill-content">
                {cleanTitle}
              </Typography>
              <div>
                <Typography className="line-clamp-4 overflow-hidden text-gray-500 text-sm leading-5 quill-content">
                  {cleanText}
                </Typography>
              </div>
            </CardContent>
          </CardActionArea>
        </Card>
      </Link>
    </div>
  );
};

export default ViewItemArticle;
