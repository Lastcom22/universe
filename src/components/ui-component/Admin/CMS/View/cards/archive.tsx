/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import React, { useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { CardActionArea, CardMedia } from '@mui/material';
import type { Language, PagesCollectionItems, PageCollectionItemAttachment, PageItemToTranslation } from '@prisma/client';
import { pdfjs } from 'react-pdf';
import dynamic from 'next/dynamic';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faFilePdf, faFileWord, faFileExcel, faFileArchive, faFilePowerpoint } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { replaceHtmlEntities } from '@/utils/replaceHtmlEntities';
import { stripHtml } from '@/pages/admin/ideas';

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemArchive = ({ page, languageId, bucketName }: { page: props; languageId: string; bucketName: string }) => {
  const [pdf, setPdf] = useState<string | null>(null);
  const [typeFile, setTypeFile] = useState<string>('');

  const iconMappings: { [key: string]: IconProp } = {
    'application/pdf': faFilePdf,
    'aplicatition/word': faFileWord,
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': faFilePowerpoint,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': faFileExcel
  };

  function getIconByFileType(fileType: string) {
    return iconMappings[fileType] || faFileArchive;
  }

  useEffect(() => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
  }, []);

  useEffect(() => {
    page.attachments.forEach((att) => {
      if (att.type === 'application/pdf') {
        const path = `https://${bucketName}.storage.googleapis.com/${att.path.replace(
          `https://storage.googleapis.com/${bucketName}/`,
          ''
        )}`;
        setTypeFile(att.type);
  
        fetch(path, {})
          .then((val) => val.arrayBuffer())
          .then((val) => {
            const blob = new Blob([val], { type: att.type });
            setPdf(URL.createObjectURL(blob));
          })
          .catch((err) => console.error(err));
      }
    });
  }, [bucketName, page.attachments]);

  const PdfViewer = dynamic(() => import('@/components/ui-component/PdfViewer'));

  const info = page.translations.find((x) => x.langId === languageId) ?? page.translations[0];

  const cleanTitle = replaceHtmlEntities(stripHtml(info?.title ?? ''));
  const cleanText = replaceHtmlEntities(stripHtml(info?.body ?? ''));

  return (
    <div className="hover:shadow-2xl">
      <Link href={page.attachments[0]?.path ?? ''} target="_blank">
        <Card className="my-8 h-80 rounded-lg shadow-lg transition-shadow duration-300 hover:shadow-2xl">
          <CardActionArea className="h-full">
            <div className="relative flex h-full flex-col">
              <div className="absolute left-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 transition-transform duration-300 hover:scale-105 hover:border">
                <FontAwesomeIcon icon={getIconByFileType(typeFile as string)} size="sm" />
              </div>
              {typeFile === 'application/pdf' ? (
                <PdfViewer maxHeight={170} pdf={pdf ?? ''} />
              ) : (
                <CardMedia
                  component="img"
                  image="/assets/images/cms_file.png"
                  alt="green"
                  className="h-40 w-full rounded-t-lg object-cover"
                />
              )}
              <CardContent className="z-10 flex flex-grow flex-col justify-between hover:bg-white">
                <Typography gutterBottom variant="h6" component="div" className="quill-content line-clamp-1 overflow-hidden hover:bg-white">
                  {cleanTitle}
                </Typography>
                <Typography className="quill-content line-clamp-4 overflow-hidden text-sm leading-5 text-gray-500">{cleanText}</Typography>
              </CardContent>
            </div>
          </CardActionArea>
        </Card>
      </Link>
    </div>
  );
};

export default ViewItemArchive;
