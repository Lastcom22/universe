import type { IdeaView } from '../Idea';
import { useTranslations } from 'next-intl';

const IdeaTags = ({ idea }: { idea: IdeaView }) => {
  const t = useTranslations('IdeaTags');

  return (
    <div className="w-full rounded border bg-white p-3 shadow-md max-sm:gap-1">
      <p className="text-md mb-3">{t('tags')}</p>
      <div className="flex flex-wrap gap-1">
        {idea.tags?.map((tag) => (
          <span className="label-text-xs mr-2 rounded border border-slate-500 p-1 text-gray-800" key={tag.id}>
            {tag.name}
          </span>
        ))}
      </div>
    </div>
  );
};

export default IdeaTags;
