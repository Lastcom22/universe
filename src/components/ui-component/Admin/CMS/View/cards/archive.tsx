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
import { faFilePdf, faFileWord, faFileExcel } from '@fortawesome/free-solid-svg-icons';
import parse from 'html-react-parser';
import Link from 'next/link';

type props = PagesCollectionItems & {
  translations: (PageItemToTranslation & { lang: Language })[];
  attachments: PageCollectionItemAttachment[];
};

const ViewItemArchive = ({ page, languageId }: { page: props; languageId: string }) => {
  const [pdf, setPdf] = useState<string | null>(null);
  const [typeFile, setTypeFile] = useState<string>('');

  const iconMappings: { [key: string]: IconProp } = {
    'application/pdf': faFilePdf,
    word: faFileWord,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': faFileExcel
  };

  function getIconByFileType(fileType: string) {
    return iconMappings[fileType] || faFilePdf;
  }

  useEffect(() => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
  }, []);

  useEffect(() => {
    page.attachments.map((att) => {
      const path = `https://universe-2023.storage.googleapis.com/${att.path.replace(`https://storage.googleapis.com/universe-2023/`, '')}`;
      setTypeFile(att.type);
      return fetch(path, {})
        .then((val) => val.arrayBuffer())
        .then((val) => {
          const blob = new Blob([val], { type: att.type });
          setPdf(URL.createObjectURL(blob));
        });
    });
  }, [page]);

  const PdfViewer = dynamic(() => import('@/components/ui-component/PdfViewer'));

  const info = page.translations.find((x) => x.langId === languageId) ?? page.translations[0];
  return (
    <div>
      <Link href={page.attachments[0]?.path ?? ''} target="_blank">
        <Card sx={{ maxWidth: 245 }} className="my-8 h-72">
          <CardActionArea>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="border-solid-1 absolute left-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-50 hover:scale-105 hover:border hover:border-2">
                <FontAwesomeIcon icon={getIconByFileType(typeFile as string)} size="sm" />
              </div>
              {typeFile === 'application/pdf' ? (
                <PdfViewer maxHeight={300} pdf={pdf ?? ''} />
              ) : (
                <div style={{ height: 370 }}>
                  <CardMedia component="img" image="/assets/images/FileDefault.jpg" alt="green iguana" />
                </div>
              )}
              <CardContent className="z-10 mt-[-180px] h-[500px] bg-zinc-50">
                <Typography gutterBottom variant="h6" component="div">
                  {parse(info?.title ?? '')}
                </Typography>
                <div>
                  <Typography className="line-clamp-2 overflow-hidden text-2xl leading-7">{parse(info?.body ?? '')}</Typography>
                </div>
              </CardContent>
            </div>
          </CardActionArea>
        </Card>
      </Link>
    </div>
  );
};

export default ViewItemArchive;
