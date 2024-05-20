import { type IdeaToContest, type Idea, type Category, RoleName, type User, type Contest, type Role } from '@prisma/client';

type ideaEvaluate = Idea & { ideaToContest?: IdeaToContest[]; category: Category };
type userMe = User & { categories: Category[]; contests: Contest[]; role: Role | null };

const IsAuthorizedEvaluate = (idea?: ideaEvaluate | null, userMe?: userMe | null) => {
  if (idea === undefined) return undefined;

  if (
    (idea?.ideaToContest === undefined || idea?.ideaToContest.length <= 0) &&
    userMe?.categories.some((uC) => uC.id === idea?.categoryId)
  ) {
    return true;
  } else if (userMe?.contests.some((con) => idea?.ideaToContest?.some((ideaC) => ideaC.contestId === con.id))) {
    return true;
  } else if (userMe?.role?.name === RoleName.ADMIN) {
    return true;
  } else {
    return false;
  }
};

export default IsAuthorizedEvaluate;
