import type { IdeaView } from '@/components/ui-component/Idea';
import IdeaLifeCycle from '@/components/ui-component/Idea/IdeaLifeCycle';
import { useTranslations } from 'next-intl';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';
import useUserLanguage from '@/hooks/useUserLanguage';

const IdeaLifeCyclePanel = ({ idea }: { idea: IdeaView }) => {
  const t = useTranslations('IdeaLifeCycle');
  const langUser = useUserLanguage();

  return (
    <div className="flex-col rounded border bg-white shadow-md max-sm:flex sm:flex-wrap">
      <p className="p-2">{t('created-at-title')}</p>
      <div className="w-4/5">
        <IdeaLifeCycle currentCycle={idea.status?.name ?? ''} image={idea.status?.image ?? ''} statusSize="h-3 w-3" detailView size="lg" />
      </div>
      <div className="bg-gray-100 p-4 text-xs text-primaryDark">
        {idea.lifeCycleHistoric?.map((his) => (
          <div key={his.id} className="my-2">
            <p className="label-text-xs text-gray-600">
              {FormatRelativeDate((his.createdAt as unknown as string) ?? '', langUser[1] === 'EN')}
              {t('created-at-time')}
            </p>
            <span className="label-text-xs">{his.status?.name ?? ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IdeaLifeCyclePanel;
