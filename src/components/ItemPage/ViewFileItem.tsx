/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { pdfjs } from 'react-pdf';
import PopoverSocialMediaRepository from '@/components/ui-component/PopoverSocialMedia/shareInRepository';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import dynamic from 'next/dynamic';
import { pickColorBasedOnBackground } from '@/utils/color';
import { env } from '@/env.mjs';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type FullRepositoryItem } from '@/pages/[slug]/[item]';

const PdfViewer = dynamic(() => import('@/components/ui-component/PdfViewer/ViewItem'));

const ViewFileItem = ({
  repositoryItem,
  bucketName,
  getLanguageId
}: { repositoryItem: FullRepositoryItem; bucketName: string } & WithLanguageProps) => {
  const languageId = getLanguageId();
  const langUser = useUserLanguage();

  const [pdf, setPdf] = useState<string | null>(null);

  const info = repositoryItem?.translations?.find((x) => x.langId === languageId) ?? repositoryItem?.translations[0];

  const colorText = pickColorBasedOnBackground(env.NEXT_PUBLIC_PRIMARY_DARK, '#000000', '#ffffff');

  useEffect(() => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
  }, []);

  useEffect(() => {
    repositoryItem.attachments.forEach((att) => {
      const path = `https://${bucketName}.storage.googleapis.com/${att.path.replace(
        `https://storage.googleapis.com/${bucketName}/`,
        ''
      )}`;
      fetch(path, {})
        .then((val) => val.arrayBuffer())
        .then((val) => {
          const blob = new Blob([val], { type: 'application/pdf' });
          setPdf(URL.createObjectURL(blob));
        }).catch((err)=> {
          console.log(err)
        });
    });
  }, [repositoryItem]);

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={repositoryItem?.id ?? ''} name={info?.title ?? ''} />
      </div>
      <div className="w-full bg-white p-10 shadow-md">
        <div className="flex w-full justify-between">
          <div className="flex gap-3">
            <FontAwesomeIcon icon={faFilePdf as IconProp} size="lg" className="m-auto" />
            <h1>{info?.title ?? ''}</h1>
          </div>
          <div>
            <div className="flex gap-7">
              {repositoryItem?.socialNetworks && <PopoverSocialMediaRepository item={repositoryItem} />}
              {repositoryItem?.attachments.map((att) => {
                return (
                  <Link key={att.id} href={att.path} target={'_blank'}>
                    <div className="inline-block rounded bg-primary p-2 text-xs hover:bg-primaryDark" style={{ color: colorText }}>
                      Download
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
        <hr className="ml-10 mt-10" />
        <div className="px-10 py-10">
          <div className="quill-content">{parse(info?.body ?? '')}</div>
          <div className="mt-5 text-xs">
            Published at:{' '}
            {repositoryItem?.createdAt ? DateTimeFormat(new Date(repositoryItem.createdAt), langUser[1]) : 'Fecha no disponible'}
          </div>
        </div>
        {pdf &&
          repositoryItem?.attachments.map((att) => {
            if (att.type === 'application/pdf') {
              return <PdfViewer pdf={pdf} key={att.id} />;
            }
            return null;
          })}
      </div>
    </>
  );
};

export default withLanguage(ViewFileItem);
