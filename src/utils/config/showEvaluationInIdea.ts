import {type EdgeConfig } from "@/types/edge_config";

export const ShowEvaluation = (IdeaInContest: boolean, isExpertContest: boolean | undefined, isExpertCategory: boolean | undefined, isAuthor: boolean, settings: EdgeConfig['evaluation_idea']) => {
  const config = settings.show_evaluations_in_ideas as 'only_expert' | 'all_user' | 'only_authors';
  const evaluationRules = {
    all_user: true,
    only_expert: IdeaInContest ? isExpertContest : isExpertCategory,
    only_authors: isAuthor,
  };

  return evaluationRules[config] || false;
};
