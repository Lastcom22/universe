import type { IdeaView } from '@/components/ui-component/Idea';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const IdeaMainPanel = ({ idea, getLanguageId }: { idea: IdeaView } & WithLanguageProps) => {
  const langId = getLanguageId();
  const t = useTranslations('IdeaDetail');

  return (
    <>
      <div className="my-4 mb-5 rounded border bg-white shadow-md">
        <div className="p-4">
          <ContentCopyIcon fontSize="small" /> {t('mainIdea')}
        </div>
        <div className="px-4 py-1">
          {idea.mainIdea?.map((main) => {
            const ideaInfo =
              main.duplicateIdea.ideaInfo.find((x) => x.languageId === langId)?.title ?? main.duplicateIdea.ideaInfo[0]?.title;
            return (
              <div key={main.id} className="my-2">
                <Link href={`../${main.duplicateIdea.id}/view`} target="_blank">
                  <p className="text-sm text-secondary">{ideaInfo}</p>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default withLanguage(IdeaMainPanel);
