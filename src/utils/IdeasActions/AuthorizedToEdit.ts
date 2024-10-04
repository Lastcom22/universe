import type { Bag, Contest, Idea, IdeaToContest, LifeCycle, User } from '@prisma/client';
import { isBefore } from 'date-fns';

type AuthorizedIdea =
  | (Idea & {
      status?: LifeCycle;
      authors: User[];
      bag?: Bag | null;
      ideaToContest?: (IdeaToContest & { contest?: Contest })[];
    })
  | null;

type user = User | { id: string | null };

const AuthorizedToEdit = ({ idea, user }: { idea: AuthorizedIdea; user: user }) => {
  const isAuthor = idea?.authors.some((aut) => aut.id === user.id);
  if (!user || !isAuthor || !idea) return { Authorized: false, message: null };

  const editStatus = idea.status?.edit;

  if (!editStatus) return { Authorized: false, message: 'stateEdit' };

  const blockEditBag = idea.bag?.blockEdit;

  if (blockEditBag) return { Authorized: false, message: 'errorEditBag' };

  const ideaToContest = idea.ideaToContest;

  const now = new Date();

  const blockEditContestDeliberationDate =
    ideaToContest && ideaToContest?.[0]?.contest?.deliberationDate && isBefore(ideaToContest?.[0]?.contest.deliberationDate, now);

  if (blockEditContestDeliberationDate) return { Authorized: false, message: 'errorEditContest' };

  const blockEditContestVoteDate =
    ideaToContest && ideaToContest?.[0]?.contest?.voteDate && isBefore(ideaToContest?.[0]?.contest.voteDate, now);

  if (blockEditContestVoteDate) return { Authorized: false, message: 'errorEditContest' };

  return {
    Authorized: true,
    message: 'edit'
  };
};

export default AuthorizedToEdit;
