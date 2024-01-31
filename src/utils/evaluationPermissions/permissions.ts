import { type IdeaToContest, type Idea, type Category, RoleName } from '@prisma/client';
import { api } from '@/utils/api';

type ideaEvaluate = Idea & { ideaToContest: IdeaToContest[]; category: Category };

const IsAuthorizedEvaluate = (idea?: ideaEvaluate | null) => {
    const { data: userMe } = api.users.me.useQuery();
  if (idea === undefined) return undefined;

  if ((idea?.ideaToContest === undefined || idea?.ideaToContest.length <= 0) && userMe?.categories.some((uC) => uC.id === idea?.categoryId)) {
    return true;
  } else if (userMe?.contests.some((con) => idea?.ideaToContest?.some((ideaC) => ideaC.contestId === con.id))) {
    return true;
  } else if (userMe?.role?.name === RoleName.ADMIN) {
    return true;
  }else {
    return false
  }
};

export default IsAuthorizedEvaluate;
