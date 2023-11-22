import type { IdeaView } from '@/components/ui-component/Idea';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const IdeaDuplicatePanel = ({ idea, getLanguageId }: { idea: IdeaView } & WithLanguageProps) => {
  const langId = getLanguageId();
  const t = useTranslations('IdeaDetail');

  return (
    <>
      <div className="mb-5 rounded border bg-white shadow-md">
        <div className="bg-yellow-100 p-4">
          <FileCopyIcon fontSize="small" />
          {t('ideaDuplicate')}
        </div>
        <div className="px-4 py-1">
          {idea.duplicateIdea?.map((duplicate) => {
            const ideaInfo =
              duplicate.mainIdea.ideaInfo.find((x) => x.languageId === langId)?.title ?? duplicate.mainIdea.ideaInfo[0]?.title;
            return (
              <div key={duplicate.id} className="my-2">
                <Link href={`../${duplicate.mainIdea.id}/view`} target="_blank">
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

export default withLanguage(IdeaDuplicatePanel);
