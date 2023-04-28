import { ContestProps } from '@/pages/contests/[id]/view';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ArticleWithTitle from '../ArticleWithTitle';
import AdviceTag from '../AdviceTag';
import type { Idea, LifeCycleGroup, LifeCycle, IdeaToContest, IdeaCategory, Comment, User, IdeaToUser } from '@prisma/client';
import IdeaComponent from '../Idea';
import { type IdeaView } from '../Idea';
import { useMemo } from 'react';

type IdeaFull = Idea & {
  comments: Comment[];
  category: IdeaCategory;
  createdBy: User;
  status: LifeCycle;
  userInteractions: IdeaToUser[];
};

const IdeasList = ({
  ideas,
  isWinner,
  lifeCycleGroupData
}: {
  ideas: IdeaFull[];
  isWinner?: boolean;
  lifeCycleGroupData:
    | (LifeCycleGroup & {
        lifeCycle: LifeCycle[];
      })[]
    | undefined;
}) => {
  return (
    <>
      {ideas.map((idea) => {
        return (
          <>
            <IdeaComponent key={`idea-${idea.id}`} winner={isWinner} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
          </>
        );
      })}
    </>
  );
};

export const ContestLastestIdeas = ({
  contest,
  lifeCycleGroupData
}: {
  contest: ContestProps;
  lifeCycleGroupData:
    | (LifeCycleGroup & {
        lifeCycle: LifeCycle[];
      })[]
    | undefined;
}) => {
  const t = useTranslations('Contest');
  const now = new Date();
  const classifiedIdeas = useMemo(
    () =>
      contest.ideas.reduce(
        (acc, idea) => {
          return {
            winner: [...acc.winner, ...(idea.isWinner ? [idea.idea] : [])],
            losser: [...acc.losser, ...(!idea.isWinner ? [idea.idea] : [])]
          };
        },
        { winner: [], losser: [] } as { winner: IdeaFull[]; losser: IdeaFull[] }
      ),
    [contest]
  );

  return (
    <>
      {contest.endDate < now && (
        <div className='pb-5 mb-5'>
          <ArticleWithTitle title={t('winner-idea-title')} />
          <div className="grid w-full grid-cols-1 gap-y-12">
            <IdeasList ideas={classifiedIdeas.winner} isWinner lifeCycleGroupData={lifeCycleGroupData} />
          </div>
        </div>
      )}

      <ArticleWithTitle title={t('lastest-ideas-title')} />
      {!contest.ideas.length && <AdviceTag error_msg={t('lastest-ideas')} />}

      <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12">
        <IdeasList ideas={classifiedIdeas.losser} lifeCycleGroupData={lifeCycleGroupData} />
      </div>
    </>
  );
};

ContestLastestIdeas.messages = ['Contest', ...Layout.messages];

export default ContestLastestIdeas;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ContestLastestIdeas.messages);

  return {
    props: {
      messages
    }
  };
}
