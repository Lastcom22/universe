/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { Document, Page } from 'react-pdf';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import { CircularProgress } from '@mui/material';

const PdfViewer = ({ pdf, maxHeight }: { pdf: string; maxHeight: number }) => {
  return (
    <>
      <div className={'overflow-hidden'}>
        <div style={{ maxWidth: 345, maxHeight: maxHeight }}>
          <Document file={pdf} className="flex justify-center" loading={<CircularProgress />}>
            <Page pageNumber={1} loading={<CircularProgress />} height={300} />
          </Document>
        </div>
      </div>
    </>
  );
};
export default PdfViewer;
