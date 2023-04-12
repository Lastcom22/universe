import type { User, Idea, Comment } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';

export type CommentIdeaView = (Comment & {
	user: User,
	idea: Idea
})

const CommentView = ({ comment }: { comment: CommentIdeaView }) => {
  const t = useTranslations('IdeaComment');

  const deleteComment = api.comment.delete.useMutation()
  
  const handleClick= (e: React.SyntheticEvent) => {
    e.preventDefault();
    const commentId = target.commentId.value

    deleteComment.mutate({id: commentId })
  }

  return (
    <div className="mt-10">
      <div className="flex flex-row">
        <div className="m-1 h-20 w-20 rounded-full bg-teal-600 py-5 text-center text-2xl text-white">A</div>
        <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
          <div className="mb-2 flex flex-row">
            <div className="items-start text-secondary">{comment?.user.name}</div>
            <div className="ml-auto rounded bg-gray-100 p-2 text-xs text-black">{comment?.createdAt.toLocaleDateString('es-ES')}</div>
          </div>
          <hr />
          <div className="mt-2 flex flex-row">
            <p>{comment?.body}</p>
              <FontAwesomeIcon icon={faTrash}  size="xs" className="ml-auto mt-2 text-secondary" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentView;
