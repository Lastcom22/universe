/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import { useState } from 'react';
import { CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

const PdfViewer = ({ pdf }: { pdf: string }) => {
  const t = useTranslations('Cms');
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
  };

  function changePage(offset: number) {
    setPageNumber((prevPageNumber) => prevPageNumber + offset);
  }

  function previousPage() {
    changePage(-1);
  }

  function nextPage() {
    changePage(1);
  }

  return (
    <>
      <div className={'overflow-hidden'}>
        <div style={{ maxWidth: 345, maxHeight: 300 }}>
        <Document file={pdf} className="flex justify-center" onLoadSuccess={onDocumentLoadSuccess} loading={<CircularProgress />}>
          <Page pageNumber={pageNumber} loading={<CircularProgress />} height={300}/>
        </Document>
        </div>
       
        <div className="text-right p-2">
          <p className="mb-2">
            {t('page')} {pageNumber || (numPages ? 1 : '--')} {t('of')} {numPages || '--'}
          </p>
          <button className="mr-5" type="button" disabled={pageNumber <= 1} onClick={previousPage}>
           <ArrowBackIosIcon />
          </button>
          <button type="button" disabled={pageNumber >= numPages!} onClick={nextPage}>
           <ArrowForwardIosIcon />
          </button>
        </div>
      </div>
    </>
  );
};
export default PdfViewer;
