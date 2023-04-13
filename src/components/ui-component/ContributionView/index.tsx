import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faCodeFork } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';
import { type CommentIdeaView } from '../CommentView';

interface Props {
  comment: CommentIdeaView
}

const ContributionView = ({comment}: Props) => {
  const t = useTranslations('IdeaComment');

  return (
    <div className="mt-10">
      <div className="flex flex-row">
        <div className="m-1 h-20 w-20 rounded-full bg-teal-600 py-5 text-center text-2xl text-white">A</div>
        <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
          <div className="mb-5 flex flex-row">
            <div className="items-start text-secondary flex-1">{comment?.user.name}</div>
            <div>
                <span className="rounded bg-gray-100 p-1 text-xs text-black mr-1">
                  <FontAwesomeIcon icon={faCodeFork} size="xs" /> contribucion</span>
                <span className="ml-auto rounded bg-gray-100 p-1 text-xs text-black">{comment?.createdAt.toLocaleDateString('es-ES')}</span>
            </div>
          </div>
          <hr />
          <div className="mt-2 flex flex-row">
            <p>{comment?.body}</p>
            <FontAwesomeIcon icon={faTrash} size="xs" className="ml-auto mt-2 text-secondary" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContributionView;
