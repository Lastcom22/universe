/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import { pdfjs } from 'react-pdf';
import type { FullRepositoryItem } from '.';
import PopoverSocialMediaRepository from '@/components/ui-component/PopoverSocialMedia/shareInRepository';
import parse from 'html-react-parser';
import dynamic from 'next/dynamic';
import type { Language, PageItemToTranslation } from '@prisma/client';

const PdfViewer = dynamic(() => import('../../../components/ui-component/PdfViewer/ViewItem'));

const ViewFileItem = ({ repositoryItem, bucketName }: { repositoryItem: FullRepositoryItem; bucketName: string }) => {
  const t = useTranslations('Cms');
  const localize = useLocalizeOrDefault();
  const localized = localize<PageItemToTranslation & { lang: Language }>(repositoryItem);

  const [pdf, setPdf] = useState<string | null>(null);

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  useEffect(() => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
  }, []);

  useEffect(() => {
    repositoryItem.attachments.map((att) => {
      const path = `https://${bucketName}.storage.googleapis.com/${att.path.replace(`https://storage.googleapis.com/${bucketName}/`, '')}`;
      return fetch(path, {})
        .then((val) => val.arrayBuffer())
        .then((val) => {
          const blob = new Blob([val], { type: 'application/pdf' });
          setPdf(URL.createObjectURL(blob));
        });
    });
  }, [repositoryItem]);

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea id={repositoryItem.id} name={localized.title} />
      </div>
      <div className="w-full bg-white p-10 shadow-md">
        <div className="flex w-full justify-between">
          <div className="flex gap-3">
            <FontAwesomeIcon icon={faFilePdf as IconProp} size="lg" className="m-auto" />
            <h1>{localized.title}</h1>
          </div>
          <div>
            <div className="flex gap-7">
              {repositoryItem.socialNetworks && <PopoverSocialMediaRepository item={repositoryItem} />}
              {repositoryItem.attachments.map((att) => {
                if (att.type === 'application/pdf') {
                  return (
                    <Link key={att.id} href={att.path} target={'_blank'}>
                      <div className="inline-block rounded bg-primary p-2 text-xs text-white hover:bg-primaryDark active:bg-primaryDarker">
                        {t('download')}
                      </div>
                    </Link>
                  );
                }
                return null;
              })}
            </div>
          </div>
        </div>
        <hr className="ml-10 mt-10" />
        <div className="px-10 py-10">
          <div>{parse(localized.body)}</div>
          <div className="mt-5 text-xs">
            {t('published_at')}: {formatter.format(new Date(repositoryItem.createdAt))}
          </div>
        </div>
        {pdf &&
          repositoryItem.attachments.map((att) => {
            if (att.type === 'application/pdf') {
              return <PdfViewer pdf={pdf} key={att.id} />;
            }
            return null;
          })}
      </div>
    </>
  );
};

export default ViewFileItem;
