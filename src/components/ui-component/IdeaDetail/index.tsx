/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import parse from 'html-react-parser';
import { faCopy, faTriangleExclamation, faFile, faDownload } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import ModalComponent from '@/components/ui-component/ModalSimilarIdeas';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Link from 'next/link';
import ExtraFieldView from '../ViewIdeaExtraField';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type EdgeConfig } from '@/types/edge_config';


const IdeaDetail = ({ idea, userMeId, settings, getLanguageId }: { idea: IdeaView; userMeId?: string; settings: EdgeConfig } & WithLanguageProps) => {
  const t = useTranslations('IdeaDetail');
  const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0];
  const constet = idea.ideaToContest[0]?.contest;
  const langId = getLanguageId();

  const ComplaintsForUser = settings.features_activation.abuse_reports === 'true';


  const [hovered, setHovered] = useState<number | null>(null);

  const [openModal, setOpenModal] = useState(false);

  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };
  
  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        <h1 className="mb-5 text-xl ">{ideaInfo?.title}</h1>
        <div className="bg-white shadow-md max-sm:mt-7">
          <div className="h-auto max-h-96 w-auto bg-slate-100">
            <Image
              alt={ideaInfo?.title ?? ''}
              src={idea.image || idea.category.image || ''}
              className="align-center m-auto h-auto max-h-96 w-auto border bg-transparent text-center"
              width={0}
              height={0}
              sizes="150vw"
            />
          </div>
          <div className="rounded-b p-10">
            <div className="mb-5">{parse(ideaInfo?.description ?? '')}</div>
          </div>
        </div>

        {idea.valueExtraField.length > 0 && <ExtraFieldView idea={idea} />}

        <div className="mt-5 flex flex-row max-sm:flex-col max-sm:gap-3">
          <div className="w-1/2 text-xs hover:cursor-pointer hover:text-secondary">
            {!idea.reportDuplicate && userMeId && (
              <div onClick={handleOpenModal}>
                {t('duplicated')}
                <span className="px-2">
                  <FontAwesomeIcon icon={faCopy as IconProp} />
                </span>
              </div>
            )}
          </div>
          {!idea.AbuseReport?.some((report) => report.Complaints.some((comp) => comp.userReportId === userMeId) && !report.Managed) && ComplaintsForUser && (
            <div className="max-sm-3 text-xs hover:cursor-pointer hover:text-secondary sm:w-1/2 sm:text-end">
              <Link href={`../../ideas/${idea.id}/abuse_reports`}>
                {t('inappropriate')}
                <span className="px-2">
                  <FontAwesomeIcon icon={faTriangleExclamation as IconProp} />
                </span>
              </Link>
            </div>
          )}
        </div>
        {idea.attachments?.length !== 0 && (
          <div className="mt-10 sm:mt-20">
            <h2 className="mb-2">{t('attachments')}</h2>
            <div className="flex max-sm:flex-col sm:gap-3">
              {idea.attachments.map((attachment, index: number) => {
                return (
                  <div key={index} className="mb-4 rounded border bg-white p-3 text-sm text-gray-500 shadow-md">
                    <FontAwesomeIcon icon={hovered === index ? (faDownload as IconProp) : (faFile as IconProp)} className="pr-2" />
                    <Link
                      href={attachment.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-secondary"
                      onMouseEnter={() => setHovered(index)}
                      onMouseLeave={() => setHovered(-1)}
                    >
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
            <div className="flex flex-row justify-between">
              <h4>{t('contest')}</h4>
            </div>
            <div>
              <Link href={`/contests/${constet?.id ?? ''}/view`}>
                {constet && <span className="text-secondary"> {constet?.contestInfo.find((x)=> x.languageId === langId)?.title ?? constet?.contestInfo[0]?.title ?? ''}</span>}
              </Link>
            </div>
          </div>
        )}
      </div>
      <ModalComponent idea={idea} open={openModal} onClose={handleCloseModal} />
    </>
  );
};

export default withLanguage(IdeaDetail);
