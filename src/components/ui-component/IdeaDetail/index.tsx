/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import parse from 'html-react-parser';
import { faCopy, faTriangleExclamation, faFile, faDownload, faUser } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import ModalComponent from '@/components/ui-component/ModalSimilarIdeas';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { api } from '@/utils/api';

import { useState } from 'react';
// import { useRouter } from 'next/router';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Link from 'next/link';


const IdeaDetail = ({ idea }: { idea: IdeaView }) => {
  const t = useTranslations('IdeaDetail');
  // const router = useRouter();
  const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0];
  const idContest = idea.ideaToContest[0]?.contestId as string
  const idIdeaExtraField = idea.valueExtraField[0]?.ideaExtraFieldId as string

  const { data: contestData } = api.contest.get.useQuery({ id: idContest })
  const { data: extraField } = api.ideaExtraField.get.useQuery({ id: idIdeaExtraField });
  const [hovered, setHovered] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);



  // if (!contestData) {
  //   return null;
  // }

  const handleOpenModal = () => {
    setOpenModal(true);
    setLoading(false) //QUITAR
  };
  
  // Cierra el modal
  const handleCloseModal = () => {
    setOpenModal(false);
  };
  
  // const markAsDuplicate = api.ideas.markAsDuplicate.useMutation();

  // const setDuplicate = () => {
  //   setLoading(true);
  //   markAsDuplicate
  //     .mutateAsync({
  //       id: idea.id,
  //       duplicate: true,
  //       createById: idea.createdById
  //     })
  //     .then(() => {
  //       router.reload();
  //     })
  //     .catch((err) => {
  //       console.log(err);
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // };

  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        <h1 className="mb-5 text-xl ">{ideaInfo?.title}</h1>
        <div className="bg-white shadow-md max-sm:mt-7">
          {idea.image && (
            <div className='bg-slate-100  max-h-96 h-auto w-auto'>
              <Image
                alt={ideaInfo?.title ?? ''}
                src={idea.image}
                className="max-h-96 h-auto w-auto text-center align-center  border m-auto"
                width={0}
                height={0}
                sizes="100vw"
              />
            </div>
          )}
          <div className="rounded-b p-10">
            <div className="mb-5">{parse(ideaInfo?.description ?? '')}</div>
          </div>
        </div>

        {idea.valueExtraField.length > 0 &&
          <div className="mt-5 rounded border bg-white p-10 shadow-md">
            <div className="mb-5">
              <p className='font-semibold'>{t('title')} </p>
              <p>{extraField?.title}</p>
            </div>
            <div className="mb-5">
              <p className='font-semibold'>{t('description')} </p>
              <p>{extraField?.description}</p>
            </div>
          </div>
        }

        <div className="mt-5 flex flex-row">
          <div className="w-1/2 text-xs hover:cursor-pointer">
            {!idea.duplicate && (
              <div onClick={handleOpenModal}>
                {t('duplicated')}
                <span className="px-2">
                  <FontAwesomeIcon icon={faCopy as IconProp} />
                </span>
              </div>
            )}
          </div>
          <div className="w-1/2 text-end text-xs hover:cursor-pointer">
           
           
            <Link href={`../../ideas/abuse_reports`}>
            {t('inappropriate')}
            </Link>
            <span className="px-2">
              <FontAwesomeIcon icon={faTriangleExclamation as IconProp} />
            </span>
          </div>
        </div>

        {idea.attachments?.length !== 0 && (
          <div className="mt-20">
            <h2 className="mb-2">{t('attachments')}</h2>
            <div className='flex gap-3'>
            {idea.attachments.map((attachment, index: number) => {
              return (
                <div key={index} className="rounded border bg-white p-3 text-sm text-gray-500 shadow-md mb-4">
                  <FontAwesomeIcon icon={hovered === index ? faDownload as IconProp : faFile as IconProp} className="pr-2" />
                  <Link href={attachment.path} target="_blank" rel="noopener noreferrer" className="hover:text-secondary" onMouseEnter={() => setHovered(index)} onMouseLeave={() => setHovered(-1)}>
                   {attachment.name}
                  </Link>
                </div>
              );
            })}
            </div>
           
          </div>
        )}

        {idea.ideaToContest.length > 0 && (
          <div className="mt-5 rounded border bg-white p-7 shadow-md">
            <div className='flex flex-row justify-between'>
              <h4>concurso</h4>
              <span className='rounded bg-primary p-1 text-xs text-white'>
                <FontAwesomeIcon icon={faUser as IconProp} className='mr-1' size='xs' />
                {t('participate-label')}
              </span>
            </div>
            <div>
              <Link href={`/contests/${contestData?.id ?? ''}/view`}>
                {contestData && (
                  <span className="text-secondary"> {contestData?.contestInfo[0]?.title}</span>
                )}
              </Link>
            </div>
          </div>
        )}
      </div>
      {loading && <LoadingCircle />}
      <ModalComponent open={openModal} onClose={handleCloseModal} />
    </>
  );
};

export default IdeaDetail;