import React, { useEffect, useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import { CardActionArea } from '@mui/material';
import type { Language, Page, PageItemCollectionToTranslation, PagesCollectionItems, PageCollectionItemAttachment } from '@prisma/client';
import Image from 'next/image';
import { pdfjs } from 'react-pdf';
import dynamic from 'next/dynamic';


type CollectionItemFull = PagesCollectionItems & {
  attachments: PageCollectionItemAttachment[];
  translations: (PageItemCollectionToTranslation & { lang: Language })[];
};

type FullPage = Page & {
  PagesCollectionItems: CollectionItemFull[];
};

const ViewPageCollection = ({ page }: { page: FullPage }) => {

    const PdfViewer = dynamic(() => import('../../../PdfViewer'));
    const [pdf, setPdf] = useState<string | null>(null);

   
    useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
      }, []);
    const arrc =  page.PagesCollectionItems[0]
      useEffect(() => {
        arrc?.attachments.map((att) => {
          const path = `https://universe-2023.storage.googleapis.com/${att.path.replace(`https://storage.googleapis.com/universe-2023/`, '')}`;
          return fetch(path, {})
            .then((val) => val.arrayBuffer())
            .then((val) => {
              const blob = new Blob([val], { type: 'application/pdf' });
              setPdf(URL.createObjectURL(blob));
            });
        });
      }, [page]);

      console.log(pdf)
  return (
    <div>
      <div className="bg-gray-200 p-4">
        <h2 className="mb-2 text-2xl font-bold">{page.title}</h2>
        <Image src={page.image ?? ''} width={500} height={500} alt="Descripción de la imagen" className="mx-auto my-auto" />
      </div>
      {page.PagesCollectionItems.map((item, index) => (
        <Card key={index} sx={{ maxWidth: 345 }} className='my-8'>
          <CardActionArea>
            <CardMedia component="img" height="140" image={`https://docs.google.com/gview?url=${item.attachments[0]?.path ?? ''}&embedded=true`} alt="PDF Image" />
            <PdfViewer pdf={'http://localhost:3000/admin/cms/edit/clo3dffng0005veh4lwkcxo6e'} />
            <CardContent>
              <Typography gutterBottom variant="h5" component="div">
                {item.type}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.type}
              </Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </div>
  );
};

export default ViewPageCollection;
