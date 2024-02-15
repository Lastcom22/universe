import { env } from "@/env.mjs";

export const ShowEvaluation = (IdeaInContest: boolean, isExpertContest: boolean | undefined, isExpertCategory: boolean | undefined, isAuthor: boolean) => {
  const config = env.NEXT_PUBLIC_CONFIG_SHOW_EVALUATIONS_IN_IDEAS as 'only_expert' | 'all_user' | 'only_authors';
  const evaluationRules = {
    all_user: true,
    only_expert: IdeaInContest ? isExpertContest : isExpertCategory,
    only_authors: isAuthor,
  };

  return evaluationRules[config] || false;
};
