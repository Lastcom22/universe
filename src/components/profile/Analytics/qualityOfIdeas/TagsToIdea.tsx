import { useTranslations } from 'next-intl';
import SectionTags from './SectionTags';
import type { PropsAnalytic } from '../ParticipationAndTalent/TalentIndividual';
import { api } from '@/utils/api';
import { CircularProgress } from '@mui/material';

const TagsToIdea = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const { data, isLoading } = api.tagToIdea.getAllWithIdeas.useQuery({ gte: rawDateStar, lte: rawDateEnd });

  const t = useTranslations('Analytics.ViewQualityOfIdeas');

  if (isLoading || !data) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="my-16">
      <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <SectionTags
            title={t('titleTagsIdeas')}
            descNull={t('nullIdeaTag')}
            type="idea"
            TooltipTex={t('tooltipIdeasTags')}
            chipData={data.top10IdeasWithTag.map((tag) => ({ label: tag.name, count: tag.ideas.length }))}
          />
        </div>
        <div>
          <SectionTags
            title={t('titleTagsVote')}
            type={t('voted')}
            descNull={t('nullTagvoted')}
            TooltipTex={t('tooltipIdeasVote')}
            chipData={data.top10IdeasToTagsVoted?.map((tag) => ({ label: tag.name, count: tag.totalVoted }))}
          />
        </div>
        <div>
          <SectionTags
            title={t('titleTagsCommnets')}
            type={t('comments')}
            descNull={t('nullTagComments')}
            TooltipTex={t('tooltipCommnetsTags')}
            chipData={data.top10IdeasToTagsComments?.map((tag) => ({ label: tag.name, count: tag.totalComments }))}
          />
        </div>
      </div>
    </div>
  );
};

export default TagsToIdea;
