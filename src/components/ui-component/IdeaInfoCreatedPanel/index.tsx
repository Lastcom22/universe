import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '../Idea';
import { useTranslations } from 'next-intl';

const IdeaInfoCreatedPanel = ({ idea }: { idea: IdeaView }) => {
  const t = useTranslations('IdeaInfoAuthor');

  return (
    <div className="mb-5 rounded border bg-white shadow-md">
      <p className="p-2">{t('created-by')}</p>
      <div className="flex flex-col p-2">
        {idea.authors.map((idea) => {
          return (
            <>
              <div className='flex flex-row'>
                <div className="m-1 h-10 w-10 rounded-full bg-teal-600 py-2 text-center text-white">A</div>
                <div className="ml-2 flex items-center text-sm">{idea.name}</div>
              </div>
            </>
          );
        })}
      </div>

      <div className="bg-gray-100 p-4 text-xs text-primary">
        <FontAwesomeIcon icon={faCalendar} size="sm" /> {idea.createdAt.toLocaleDateString('es-ES')}
      </div>
    </div>
  );
};

export default IdeaInfoCreatedPanel;
