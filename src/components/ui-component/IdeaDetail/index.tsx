import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import parse from 'html-react-parser';
import { faCopy, faTriangleExclamation, faFile, faDownload } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { api } from '@/utils/api';
import { useState } from 'react';
import { useRouter } from 'next/router';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Link from 'next/link';

const IdeaDetail = ({ idea }: { idea: IdeaView }) => {
  const t = useTranslations('IdeaDetail');
  const router = useRouter();
  const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0];
  const [hovered, setHovered] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  const markAsDuplicate = api.ideas.markAsDuplicate.useMutation();

  const setDuplicate = () => {
    setLoading(true);
    markAsDuplicate
      .mutateAsync({
        id: idea.id,
        duplicate: true,
        createById: idea.createdById
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        <h2 className="mb-5 text-xl ">{ideaInfo?.title}</h2>
        <div className="bg-white shadow-md max-sm:mt-7">
          {idea.image ? (
            <Image alt={ideaInfo?.title ?? ''} src={idea.image} className="max-h-96 w-full rounded-t border" width={1980} height={1980} />
          ) : idea.category.image ? (
            <Image
              alt={ideaInfo?.title ?? ''}
              src={idea.category.image}
              className="max-h-96 w-full rounded-t border"
              width={1980}
              height={1980}
            />
          ) : (
            ''
          )}
          <div className="rounded-b border p-10">
            <div className="mb-5">{parse(ideaInfo?.description ?? '')}</div>
          </div>
        </div>

        <div className="mt-5 rounded border bg-white p-10 shadow-md">
          <div className="mb-5">
            <p>{t('title')} </p>
            <p>{ideaInfo?.title}</p>
          </div>
          <div className="mb-5">
            <p>{t('type')} </p>
            <p>{idea.category.name}</p>
          </div>
          <div className="mb-5">
            <p>{t('description')} </p>
            {parse(ideaInfo?.description ?? '')}
          </div>
        </div>

        <div className="mt-5 flex flex-row">
          <div className="w-1/2 text-xs hover:cursor-pointer">
            {!idea.duplicate && (
              <div onClick={setDuplicate}>
                {t('duplicated')}
                <span className="px-2">
                  <FontAwesomeIcon icon={faCopy as IconProp} />
                </span>
              </div>
            )}
          </div>
          <div className="w-1/2 text-end text-xs hover:cursor-pointer">
            {t('inappropriate')}
            <span className="px-2">
              <FontAwesomeIcon icon={faTriangleExclamation as IconProp} />
            </span>
          </div>
        </div>
        {idea.attachments.length !== 0 && (
          <div className="mt-7 w-1/3">
            <h2 className="mb-2">{t('attachments')}</h2>
            {idea.attachments.map((attachment: string, index: number) => {
              const { title, url } = JSON.parse(attachment) as { title: string; url: string };
              console.log(title, url);
              return (
                <div key={index} className="w-60 rounded border bg-white p-3 text-sm text-gray-500 shadow-md mb-4">
                  <FontAwesomeIcon icon={hovered === index ? faDownload as IconProp : faFile as IconProp} className="pr-2" />
                  <Link href={`https://${url}`} target="_blank" rel="noopener noreferrer" className="hover:text-secondary" onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(-1)}>
                    {title}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {loading && <LoadingCircle />}
    </>
  );
};

export default IdeaDetail;
