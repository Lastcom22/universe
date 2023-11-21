import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faTrash, faCodePullRequest } from '@fortawesome/free-solid-svg-icons';
import { type CommentIdeaView } from '@/components/ui-component/CommentView';
import Button from '@/components/ui-component/Button';
import { api } from '@/utils/api';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import NameWithInitial from '../NameWithInitial';

interface Props {
  comment: CommentIdeaView;
  userId?: string;
}

const ContributionView = ({ comment, userId }: Props) => {
  const t = useTranslations('IdeaComment');

  const ignoreContribution = api.comment.ignoreContribution.useMutation();

  const doIgnoreContribution = () => {
    ignoreContribution.mutate({
      commentId: comment.id,
      commentUserId: comment.userId,
      ideaUserId: comment.idea.createdById
    });
  };

  return (
    <div className="mt-10">
      <div className="flex flex-row">
        <div className="m-1 rounded-full text-center text-xl text-white max-sm:py-4">
          <Link href={`../../users/${comment?.user?.id}/view`}>
            <NameWithInitial onlyInitial={true} name={comment?.user.name ?? ''} classSize="w-16 h-16 p-4" />
          </Link>
        </div>
        <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
          <div className="mb-5 flex flex-row">
            <Link href={`../../users/${comment?.user?.id}/view`}>
              <div className="flex-1 items-start text-secondary">{comment?.user.name}</div>
            </Link>
            <span className="ml-auto rounded bg-gray-100 p-1 text-xs text-black">{comment?.createdAt.toLocaleDateString('es-ES')}</span>
            <div>
              {comment?.accepted && (
                <span className="mr-1 rounded bg-gray-100 p-1 px-2 text-xs text-black">
                  {t('contribution-title-singular')}{' '}
                  <FontAwesomeIcon icon={faCodePullRequest as IconProp} size="xs" className="ml-auto mt-3 text-secondary" />
                </span>
              )}
            </div>
          </div>
          <hr />
          <div className="mt-2 flex flex-col">
            <p>{comment?.body}</p>
            {comment.idea.createdById === userId && (
              <>
                {!comment?.accepted && (
                  <div className="ml-auto mt-2 flex flex-row">
                    <Button
                      label={t('reject_contribution')}
                      classButton="ml-auto mx-2 text-primary"
                      disabled
                      onClick={doIgnoreContribution}
                    />
                    <Link href={`/comments/${comment?.id}/acceptContribution`}>
                      <Button
                        label={t('accept_contributtion')}
                        classButton="ml-auto rounded bg-secondary text-white p-1 text-xs text-black mx-2"
                      />
                    </Link>
                    <FontAwesomeIcon icon={faTrash as IconProp} size="xs" className="ml-auto mt-3 text-secondary" />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContributionView;
