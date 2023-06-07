/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { CircularProgress } from '@mui/material';
import type {
  Language,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageRepositoryItemCategory,
  RepositoryCategoryToTranslation
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useState, type ReactElement } from 'react';
import { Document, Outline, Page, pdfjs } from 'react-pdf';
import { env } from '@/env.mjs';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilePdf, faLink } from '@fortawesome/free-solid-svg-icons';

type FullRepositoryItem = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  categories: PageRepositoryItemCategory & {
    category: PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };
  };
};

const ViewLinkItem = ({ repositoryItem }: { repositoryItem: FullRepositoryItem }) => {
  const t = useTranslations('Cms');
  const localize = useLocalizeOrDefault();
  const localized = localize<PageItemToTranslation & { lang: Language }>(repositoryItem);
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  return (
    <>
      <div className="flex w-full">
        <BreadcrumbsIdea />
      </div>

      <div className="w-full bg-white p-10 shadow-md">
        <div className="flex w-full justify-end">
          <Link href={localized.url ?? '#'} target={'_blank'}>
            <div className="inline-block rounded bg-primary p-2 text-xs text-white hover:bg-primaryDark active:bg-primaryDarker">
              {t('open_link')}
            </div>
          </Link>
        </div>
        <div className= 'flex justify-start w-36'>
          <FontAwesomeIcon icon={faLink} size="lg" className="m-auto" />
          <h1>{localized.title}</h1>
          </div>
          <hr className='ml-10 mt-10 ' />
        <div className="px-10 py-10">
          <div>{localized.body}</div>
          <div className='text-xs mt-5'>
            {t('published_at')}: {formatter.format(new Date(repositoryItem.createdAt))}
          </div>
        </div>
      </div>
    </>
  );
};

const ViewFileItem = ({ repositoryItem, bucketName }: { repositoryItem: FullRepositoryItem; bucketName: string }) => {
  const t = useTranslations('Cms');
  const localize = useLocalizeOrDefault();
  const localized = localize<PageItemToTranslation & { lang: Language }>(repositoryItem);

  const [pdf, setPdf] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
  };

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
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
      <div className="flex w-full">
        <BreadcrumbsIdea />
      </div>

      <div className="w-full bg-white p-10 shadow-md">
        <div className="flex w-full justify-end">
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
        <div className= 'flex justify-start w-36'>
          <FontAwesomeIcon icon={faFilePdf} size="lg" className="m-auto" />
          <h1>{localized.title}</h1>
        </div>
        <hr className='ml-10 mt-10' />
        <div className="px-10 py-10">
          <div>{localized.body}</div>
          <div className='text-xs mt-5'>
            {t('published_at')}: {formatter.format(new Date(repositoryItem.createdAt))}
          </div>
        </div>
        {pdf &&
          repositoryItem.attachments.map((att) => {
            if (att.type === 'application/pdf') {
              return (
                <div key={`pdf-${att.id}`} className={'overflow-hidden'}>
                  <Document key={att.id} file={pdf} className='flex justify-center' onLoadSuccess={onDocumentLoadSuccess} loading={<CircularProgress />}>
                    <Outline onItemClick={onItemClick} />
                    <Page pageNumber={pageNumber} loading={<CircularProgress />} />
                  </Document>
                  <div className='text-right'>
                    <p className='mb-2'>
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
              );
            }
            return null;
          })}
      </div>
    </>
  );
};

const CmsViewItem = ({
  repositoryItem,
  bucketName
}: {
  repositoryItem: FullRepositoryItem;
  slug: string;
  item: string;
  bucketName: string;
}) => {
  return (
    <>
      {repositoryItem.type === 'LINK' && <ViewLinkItem repositoryItem={repositoryItem} />}
      {repositoryItem.type === 'ATTACHMENT' && <ViewFileItem bucketName={bucketName} repositoryItem={repositoryItem} />}
    </>
  );
};

export default CmsViewItem;

CmsViewItem.messages = ['Cms', ...Layout.messages];
CmsViewItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsViewItem.messages);
  const { slug, item } = context.query;

  const repositoryItem = await prisma.pageRepositoryItem.findUnique({
    where: {
      id: item as string
    },
    include: {
      attachments: true,
      translations: {
        include: {
          lang: true
        }
      },
      categories: {
        include: {
          category: {
            include: {
              translations: {
                include: {
                  lang: true
                }
              }
            }
          }
        }
      }
    }
  });

  if (!repositoryItem) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    }
  }

  return {
    props: {
      messages,
      slug,
      item,
      bucketName: env.GCS_BUCKET_NAME,
      repositoryItem: {
        ...repositoryItem,
        createdAt: repositoryItem.createdAt.getTime(),
        updatedAt: repositoryItem.updatedAt.getTime(),
        attachments: repositoryItem.attachments.map((at) => {
          return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
        })
      }
    }
  };
}
