import type { RepositoryItemFull } from '@/pages/[slug]';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { PageRepositoryItemType, type Language, type PageItemToTranslation } from '@prisma/client';
import Link from 'next/link';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faLink, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import { pdfjs } from 'react-pdf';
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

const RepositoryItemView = ({ slug, item, bucketName }: { slug: string; item: RepositoryItemFull; bucketName: string }) => {
  const getLocalized = useLocalizeOrDefault();
  const [pdf, setPdf] = useState<string | null>(null);
  const langUser = useUserLanguage();
  const translation = getLocalized<PageItemToTranslation & { lang: Language }>(item);
  const [typeFile, setTypeFile] = useState<string>('');

  useEffect(() => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
  }, []);

  useEffect(() => {
    item.attachments.forEach((att) => {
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
  }, [bucketName, item.attachments]);  

  const PdfViewer = dynamic(() => import('@/components/ui-component/PdfViewer'));

  return (
    <Link href={`/${slug}/${item.id}`}>
      <div className="flex">
        <div className="relative m-2 h-96 flex-1 rounded bg-white hover:shadow-lg">
          {item.type === PageRepositoryItemType.ATTACHMENT &&
            (typeFile === 'application/pdf' ? (
              <div>
                <PdfViewer maxHeight={150} pdf={pdf ?? ''} />
              </div>
            ) : typeFile.includes('image') ? (
              <Image
                width={270}
                height={250}
                src={item.attachments[0]?.path ?? ''}
                alt={'Error'}
                className="h-40 max-h-screen w-full rounded-t object-cover"
              />
            ) : (
              <Image
                width={270}
                height={250}
                src="/assets/images/cms_file.png"
                alt={'Error'}
                className="h-40 max-h-screen w-full rounded-t object-cover"
              />
            ))}

          <div>
            {item.type === PageRepositoryItemType.LINK && (
              <Image
                width={270}
                height={250}
                src={item.image || '/assets/images/cms_file.png'}
                alt={'error'}
                className="h-40 max-h-screen w-full	rounded-t object-cover"
              />
            )}
          </div>
          <div className="z-2 10 absolute right-0 top-36 h-9 w-7 rounded-tl-md bg-white px-2 py-0">
            {item.type === PageRepositoryItemType.LINK && <FontAwesomeIcon icon={faLink as IconProp} size="xs" className="" />}
            {item.type === PageRepositoryItemType.ATTACHMENT && <FontAwesomeIcon icon={faFilePdf as IconProp} size="xs" className="" />}
          </div>
          <div className=" m-2 flex-1 px-3 py-4">
            <h3 className="h-8">{translation.title}</h3>
            <HTMLEllipsis unsafeHTML={translation.body} maxLine={2} ellipsis="..." basedOn="letters" className="mt-6 pt-10 text-sm" />
            <p className="absolute right-2 top-80 text-right text-xs">{DateTimeFormat(item.createdAt, langUser[1], 'short', true)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RepositoryItemView;
