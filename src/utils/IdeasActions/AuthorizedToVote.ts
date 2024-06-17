import type { Bag, Contest, Idea, IdeaToContest, LifeCycle, User } from '@prisma/client';
import { isAfter, isBefore } from 'date-fns';

type AuthorizedIdea =
  | (Idea & {
      status?: LifeCycle;
      authors: User[];
      bag?: Bag | null;
      ideaToContest?: (IdeaToContest & { contest?: Contest })[];
    })
  | null;

type user = User | { id: string | null | undefined };

const AuthorizedToVote = ({
  idea,
  user,
  AUTOVOTES,
  hasVoted
}: {
  idea: AuthorizedIdea;
  user: user;
  AUTOVOTES: boolean;
  hasVoted: boolean;
}) => {
  if (!user) return { Authorized: false, message: null };
  if (hasVoted) return { Authorized: false, message: 'voted' };

  if (!AUTOVOTES) return { Authorized: false, message: 'allowedAUTOVOTES' };

  const voteStatus = idea?.status?.vote;

  if (!voteStatus) return { Authorized: false, message: 'stateVote' };

  const voteBag = idea.bag?.blockVotes;

  if (voteBag) return { Authorized: false, message: 'bagVote' };

  const contestIdea = idea.ideaToContest;

  const now = new Date();

  const blockVotedContest =
    contestIdea && contestIdea?.[0]?.contest?.deliberationDate && isBefore(contestIdea?.[0]?.contest.deliberationDate, now);

  if (blockVotedContest) return { Authorized: false, message: 'errorvotedcontest' };

  const contestVotingStage = contestIdea && contestIdea?.[0]?.contest?.voteDate && isAfter(contestIdea?.[0]?.contest?.voteDate, now);

  if (contestVotingStage) return { Authorized: false, message: 'errorvotedcontest' };

  return { Authorized: true, message: 'vote' };
};

export default AuthorizedToVote;
