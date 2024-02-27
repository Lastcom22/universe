import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faTrash, faCodePullRequest, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { type CommentIdeaView } from '@/components/ui-component/CommentView';
import Button from '@/components/ui-component/Button';
import { api } from '@/utils/api';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import NameWithInitial from '../NameWithInitial';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import { useRouter } from 'next/router';
import { useMemo, useRef, useState } from 'react';
import ModalConfirmationDelete from '../ModalConfirmationDelete';
import { env } from '@/env.mjs';
import useUserLanguage from '@/hooks/useUserLanguage';
import { googleTranslations } from '@/services/googleTranslateService';
import Image from 'next/image';
import { CircularProgress } from '@mui/material';
import {type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';

interface Props {
  comment: CommentIdeaView;
  userId?: string;
  settings: EdgeConfig;
}
const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const ContributionView = ({ comment, userId, settings }: Props) => {

  //settings
  const configTranslations = settings.features_activation.google_translations === 'true';
  const ComplaintsForUser = settings.features_activation.abuse_reports === 'true';
  const show_complete_name = settings.login.show_complete_name_instead_of_login === 'true';

  
  const langUser = useUserLanguage();
  const t = useTranslations('IdeaComment');
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [possibleTranslation, setPossibleTranslation] = useState(false);
  const [translations, setTranslations] = useState<string | null>('');
  const [isLoadingTranslations, setIsLoadingTranslations] = useState(false);

  const LangUser = langUser[1] || langDefault;

  const ignoreContribution = api.comment.ignoreContribution.useMutation();

  const doIgnoreContribution = () => {
    ignoreContribution
      .mutateAsync({
        commentId: comment.id,
        commentUserId: comment.userId,
        ideaUserId: comment.idea.createdById
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };
  const dialogRef = useRef();
  const deleteCommentMutate = api.comment.delete.useMutation();

  const handleClose = () => {
    setOpen(false);
  };

  const doDelete = () => {
    handleClose();
    const commentId = comment.id;
    const ideaId = comment.ideaId;

    deleteComment({ commentId, ideaId })
      .catch(() => console.error('refetch error'))
      .finally(() => {
        router.reload();
      });
  };

  const deleteComment = async ({ commentId, ideaId }: { commentId: string; ideaId: string }) => {
    await deleteCommentMutate.mutateAsync({ commentId: commentId, ideaId: ideaId });
  };

  const imageUser = comment.user.details?.image ?? comment.user.image;

  useMemo(() => {
    if(configTranslations){
      const dataTranslations = googleTranslations(comment.body);
      dataTranslations
        .then((r) => {
          if (r.detectedLanguage !== LangUser.toLocaleLowerCase()) {
            setPossibleTranslation(true);
          }
        })
        .catch((err) => console.log(err));
    }
   
  }, [LangUser, comment.body, configTranslations]);

  const asynTranslations = () => {
    setIsLoadingTranslations(true);
    if (!translations) {
      const dataTranslations = googleTranslations(comment.body, LangUser.toLocaleLowerCase());

      dataTranslations
        .then((r) => {
          setTranslations(r.translatedText);
          setIsLoadingTranslations(false);
        })
        .catch((err) => console.log(err));
    } else {
      setTranslations('');
      setIsLoadingTranslations(false);
    }
  };

  return (
    <div className="mt-10">
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={doDelete}
        messageDialog={t('comment-delete-message')}
        textButton={t('comment-delete-button')}
      />
      <div className="flex flex-row">
        <div className="m-1 rounded-full text-center text-xl text-white max-sm:py-4">
          <Link href={`../../users/${comment?.user?.id}/view`}>
            <NameWithInitial
              image={imageUser}
              onlyInitial={true}
              name={NameUser(comment?.user, show_complete_name)}
              classSize={`w-16 h-16 ${!imageUser ? 'p-4' : ''}`}
            />
          </Link>
        </div>
        <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
          <div className="ms:flex-row mb-5 flex max-sm:flex-col sm:justify-between">
            <Link href={`../../users/${comment?.user?.id}/view`}>
              <div className="flex-1 items-start text-secondary">{NameUser(comment?.user, show_complete_name)}</div>
            </Link>
            <div className="flex flex-row ">
              <span className="mx-3 rounded bg-gray-100 p-1 text-xs text-black sm:ml-auto">
                {FormatRelativeDate(comment?.createdAt as unknown as string, t)}
              </span>
              {comment?.accepted && (
                <span className="flex items-center rounded bg-gray-100 p-1 ">
                  <span className="text-xs text-black">{t('contribution-title-singular')}</span>
                  <FontAwesomeIcon icon={faCodePullRequest as IconProp} className="ml-1 text-xs text-secondary" />
                </span>
              )}
            </div>
          </div>
          <hr />
          <div className="mt-2 flex flex-col">
            <p>{comment?.body}</p>
            {possibleTranslation && (
              <div className="mb-1 mt-3 flex text-secondary hover:cursor-pointer" onClick={asynTranslations}>
                <p className="text-xs underline">{t('viewTranslations')}</p>
              </div>
            )}
            {translations && (
              <>
                <p className="font-thin italic">{translations}</p>
                <Image
                  src={'/assets/images/powered-by-google-translations.png'}
                  alt="error img google"
                  width={200}
                  height={200}
                  className="w-1/12"
                />
              </>
            )}
            {isLoadingTranslations && (
              <span className="m-2">
                <CircularProgress size={15} />
              </span>
            )}

            <div className="ml-auto mt-2 flex max-sm:flex-col max-sm:gap-3 sm:flex-row">
              {!comment?.accepted && (
                <>
                  {comment.idea.createdById === userId && (
                    <>
                      <Button
                        label={t('reject_contribution')}
                        classButton="ml-auto mx-2 text-primary max-sm:w-full"
                        onClick={doIgnoreContribution}
                        white
                      />
                      <Link href={`/comments/${comment?.id}/acceptContribution`}>
                        <Button
                          label={t('accept_contributtion')}
                          classButton="ml-auto rounded max-sm:w-full bg-secondary text-white p-1 text-xs text-black mx-2"
                        />
                      </Link>
                    </>
                  )}
                </>
              )}
              {comment.userId === userId ? (
                <p className="hover:cursor-pointer" onClick={() => setOpen(true)}>
                  <FontAwesomeIcon icon={faTrash as IconProp} size="xs" className="ml-auto mt-3 text-secondary" />
                </p>
              ) : (
                ComplaintsForUser && (
                  <Link href={`../../comments/${comment?.id}/abuseReport`}>
                    <FontAwesomeIcon icon={faTriangleExclamation as IconProp} size="xs" className="ml-auto mt-2 text-secondary" />
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContributionView;
