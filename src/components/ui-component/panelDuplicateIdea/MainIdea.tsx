import type { IdeaView } from '@/components/ui-component/Idea';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const IdeaMainPanel = ({ idea }: { idea: IdeaView } ) => {
  const t = useTranslations('IdeaDetail');

  return (
    <>
      <div className="my-4 mb-5 rounded border bg-white shadow-md">
        <div className="p-4">
          <ContentCopyIcon fontSize="small" /> {t('mainIdea')}
        </div>
        <div className="px-4 py-1">
          {idea.mainIdea?.map((main) => {
            return (
              <div key={main.id} className="my-2">
                <Link href={`../${main.duplicateIdea.id}/view`} target="_blank">
                  <p className="text-sm text-secondary">{main.duplicateIdea.title ?? ''}</p>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default IdeaMainPanel;
