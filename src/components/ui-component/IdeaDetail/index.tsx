/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import parse from 'html-react-parser';
import { faCopy, faTriangleExclamation, faFile, faDownload } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import ModalComponent from '@/components/ui-component/ModalSimilarIdeas';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { googleTranslations } from '@/services/googleTranslateService';
import { useMemo, useState } from 'react';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Link from 'next/link';
import ExtraFieldView from '../ViewIdeaExtraField';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type EdgeConfig } from '@/types/edge_config';
import useUserLanguage from '@/hooks/useUserLanguage';
import { env } from '@/env.mjs';
import { CircularProgress } from '@mui/material';

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const IdeaDetail = ({
  idea,
  userMeId,
  settings,
  getLanguageId
}: { idea: IdeaView; userMeId?: string; settings: EdgeConfig } & WithLanguageProps) => {
  const t = useTranslations('IdeaDetail');
  const [possibleTranslation, setPossibleTranslation] = useState(false);
  const [translations, setTranslations] = useState<string | null>('');
  const [isLoadingTranslations, setIsLoadingTranslations] = useState(false);
  const [isTranslations, setIsTranslations] = useState(false);
  const [descTranslations, setDescTranslations] = useState<string | null>('');

  const constet = idea.ideaToContest?.[0]?.contest;
  const langId = getLanguageId();
  const langUser = useUserLanguage();

  const LangUser = langUser[1] || langDefault;

  //config
  const configTranslations = settings.features_activation.google_translations === 'true';

  const ComplaintsForUser = settings.features_activation.abuse_reports === 'true';

  const [hovered, setHovered] = useState<number | null>(null);

  const [openModal, setOpenModal] = useState(false);

  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  useMemo(() => {
    if (configTranslations) {
      const dataTranslations = googleTranslations(idea?.title ?? '');
      dataTranslations
        .then((r) => {
          if (r.detectedLanguage !== LangUser.toLocaleLowerCase()) {
            setPossibleTranslation(true);
          }
        })
        .catch((err) => console.log(err));
    }
  }, [LangUser, idea?.title, configTranslations]);

  const asynTranslations = async () => {
    try {
      setIsLoadingTranslations(true);

      const translate = async (text: string) => {
        const result = await googleTranslations(text, LangUser.toLocaleLowerCase());
        return result.translatedText;
      };

      const titleTranslations = await translate(idea?.title ?? '');
      const descriptionTranslations = await translate(idea?.description ?? '');

      setTranslations(titleTranslations);
      setDescTranslations(descriptionTranslations);

      setIsTranslations(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingTranslations(false);
    }
  };

  const description = idea?.description ? cleanDescription(idea.description) : '';

  return (
    <>
      <div className="mr-5 flex w-3/4 flex-col max-sm:w-full">
        {isTranslations ? <h1 className="mb-5 text-xl ">{translations}</h1> : <h1 className="mb-5 text-xl ">{idea?.title ?? ''}</h1>}
        <div className="bg-white shadow-md max-sm:mt-7">
          <div className="h-auto max-h-96 w-auto bg-slate-100">
            <Image
              alt={idea?.title ?? ''}
              src={idea.image || idea.category.image || ''}
              className="align-center m-auto h-auto max-h-96 w-auto border bg-transparent text-center"
              width={0}
              height={0}
              sizes="150vw"
            />
          </div>
          <div className="rounded-b p-10">
            <div className="mb-5 quill-content">{parse(description ?? '')}</div>
          </div>
          {possibleTranslation &&
            (isTranslations ? (
              <div className="m-6 mt-3">
                <p className="font-thin italic">{parse(descTranslations ?? '')}</p>
                <Image
                  src={'/assets/images/powered-by-google-translations.png'}
                  alt="error img google"
                  width={200}
                  height={200}
                  className="w-1/12"
                />
              </div>
            ) : (
              <div className="m-6 mt-3 flex text-secondary hover:cursor-pointer" onClick={asynTranslations}>
                <p className="text-xs underline">{t('viewTranslations')}</p>
              </div>
            ))}
          {isLoadingTranslations && (
            <span className="m-2">
              <CircularProgress size={15} />
            </span>
          )}
        </div>
        {idea.valueExtraField && idea.valueExtraField?.length > 0 && <ExtraFieldView idea={idea} />}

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
          {!idea.AbuseReport?.some((report) => report.Complaints.some((comp) => comp.userReportId === userMeId) && !report.Managed) &&
            ComplaintsForUser && (
              <div className="max-sm-3 text-xs hover:cursor-pointer hover:text-secondary max-sm:mb-8 sm:w-1/2 sm:text-end">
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
              {idea.attachments?.map((attachment, index: number) => {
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

        {idea.ideaToContest && idea.ideaToContest?.length > 0 && (
          <div className="mt-5 rounded border bg-white p-7 shadow-md">
            <div className="flex flex-row justify-between">
              <h4>{t('contest')}</h4>
            </div>
            <div>
              <Link href={`/contests/${constet?.id ?? ''}/view`}>
                {constet && (
                  <span className="text-secondary">
                    {constet?.contestInfo.find((x) => x.languageId === langId)?.title ?? constet?.contestInfo[0]?.title ?? ''}
                  </span>
                )}
              </Link>
            </div>
          </div>
        )}
      </div>
      {openModal && <ModalComponent idea={idea} open={openModal} onClose={handleCloseModal} />}
    </>
  );
};

export default withLanguage(IdeaDetail);

const cleanDescription = (description: string): string => {
  // Expresión regular para eliminar el token y la fecha de expiración de las URLs
  const urlPattern = /https:\/\/[^ ]+\/uploads\/attachments\/[^ ]+\?(?:[^"]+)/g;
  // Expresión regular para reemplazar las barras invertidas con comillas dobles
  const backslashPattern = /\\\"/g;
  // Expresión regular para eliminar caracteres de nueva línea
  const newlinePattern = /\\r\\n/g;

  // Eliminar token y fecha de expiración de las URLs
  let cleanedDescription = description.replace(urlPattern, (url) => url.split('?')[0] || url);
  // Reemplazar barras invertidas con comillas dobles
  cleanedDescription = cleanedDescription.replace(backslashPattern, '"');
  // Eliminar caracteres de nueva línea
  cleanedDescription = cleanedDescription.replace(newlinePattern, ' ');

  return cleanedDescription;
};
