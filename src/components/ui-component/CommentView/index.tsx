import type { User, Idea, Comment, UserDetails } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import { useRef } from 'react';
import { useSession } from 'next-auth/react';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import { CircularProgress } from '@mui/material';
import * as React from 'react';
import NameWithInitial from '../NameWithInitial';
import Link from 'next/link';
import { env } from '@/env.mjs';
export type CommentIdeaView = Comment & {
  user: User & {details?: UserDetails | null};
  idea: Idea;
};
const ComplaintsForUser = env.NEXT_PUBLIC_CONFIG_CONPLAINTS_ENABLED_FOR_USERS === 'true';

const CommentView = ({ comment }: { comment: CommentIdeaView }) => {
  const t = useTranslations('IdeaComment');
  const router = useRouter();

  const [open, setOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const { data } = useSession();
  const user = data?.user;

  const dialogRef = useRef();

  const deleteCommentMutate = api.comment.delete.useMutation();

  const handleClose = () => {
    setOpen(false);
  };

  const doDelete = () => {
    handleClose();
    const commentId = comment.id;
    const ideaId = comment.ideaId;

    setIsDeleting(true);
    deleteComment({ commentId, ideaId })
      .catch(() => console.error('refetch error'))
      .finally(() => {
        router.reload();
        setIsDeleting(false);
      });
  };

  const deleteComment = async ({ commentId, ideaId }: { commentId: string; ideaId: string }) => {
    await deleteCommentMutate.mutateAsync({ commentId: commentId, ideaId: ideaId });
  };

  const imageUser = comment?.user?.details?.image ?? comment?.user?.image;

  return (
    <>
      <ModalConfirmationDelete
        ref={dialogRef}
        open={open}
        closeModal={handleClose}
        onConfirm={doDelete}
        messageDialog={t('comment-delete-message')}
        textButton={t('comment-delete-button')}
      />
      <div className="mt-10">
        <div className="flex flex-row">
          <div className="m-1 rounded-full text-center text-xl text-white max-sm:py-4">
            <Link href={`../../users/${comment?.user?.id}/view`}>
              <NameWithInitial image={imageUser} onlyInitial name={comment?.user?.name ?? ''} classSize={`w-16 h-16 ${!imageUser ? 'p-4': ''}`} />
            </Link>
          </div>
          <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
            <div className="mb-2 flex flex-row">
              <Link href={`../../users/${comment?.user?.id}/view`}>
                <div className="items-start text-secondary">{comment?.user?.name}</div>
              </Link>
              <div className="ml-auto rounded bg-gray-100 p-2 text-xs text-black">
                {FormatRelativeDate(comment?.createdAt as unknown as string, t)}
              </div>
            </div>
            <hr />
            <div className="mt-2">
              <p>{comment?.body}</p>
            </div>
            <div className="flex flex-row justify-end">
              <p className="hover:cursor-pointer" onClick={() => setOpen(true)}>
                {isDeleting && (
                  <span className="m-1 justify-end">
                    <CircularProgress size={15} />
                  </span>
                )}
                {comment.userId == user?.id && (
                  <FontAwesomeIcon icon={faTrash as IconProp} size="xs" className="ml-auto mt-2 text-secondary" />
                )}
              </p>
              <p className="hover:cursor-pointer">
                {comment.userId !== user?.id && ComplaintsForUser && (
                  <Link href={`../../comments/${comment?.id}/abuseReport`}>
                    <FontAwesomeIcon icon={faTriangleExclamation as IconProp} size="xs" className="ml-auto mt-2 text-secondary" />
                  </Link>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CommentView;
