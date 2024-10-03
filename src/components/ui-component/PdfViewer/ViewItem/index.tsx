/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Document, Outline, Page } from 'react-pdf';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import { useState } from 'react';
import { CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';

const PdfViewerItems = ({ pdf }: { pdf: string }) => {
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

  function onItemClick({ pageNumber: itemPageNumber }: { pageNumber: number }) {
    setPageNumber(itemPageNumber);
  }

  return (
    <>
      <div className={'overflow-hidden'}>
        <Document file={pdf} className="flex justify-center" onLoadSuccess={onDocumentLoadSuccess} loading={<CircularProgress />}>
          <Outline onItemClick={onItemClick} />
          <Page pageNumber={pageNumber} loading={<CircularProgress />} />
        </Document>
        <div className="text-right">
          <p className="mb-2">
            {t('page')} {pageNumber || (numPages ? 1 : '--')} {t('of')} {numPages || '--'}
          </p>
          <button className="mr-5" type="button" disabled={pageNumber <= 1} onClick={previousPage}>
            {t('previous')}
          </button>
          <button type="button" disabled={pageNumber >= numPages!} onClick={nextPage}>
            {t('next')}
          </button>
        </div>
      </div>
    </>
  );
};
export default PdfViewerItems;
