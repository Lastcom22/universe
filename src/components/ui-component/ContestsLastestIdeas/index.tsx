import { type ContestProps } from '@/components/contest/DetailContest';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import type { LifeCycleGroup, LifeCycle, IdeaToUser } from '@prisma/client';
import IdeaComponent from '@/components/ui-component/Idea';
import { useMemo } from 'react';
import type { IdeaView } from '@/components/ui-component/Idea';
import Advice from '@/components/ui-component/Advice';

const IdeasList = ({
  ideas,
  isWinner,
  lifeCycleGroupData,
  ideaToUser
}: {
  ideas: IdeaView[];
  isWinner?: boolean;
  ideaToUser?: IdeaToUser;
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
            <IdeaComponent key={`idea-${idea.id}`} ideaToUser={ideaToUser} winner={isWinner} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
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
        { winner: [], losser: [] } as { winner: IdeaView[]; losser: IdeaView[] }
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
      {!contest.ideas.length && <Advice parentClassName='flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 py-4' className='flex-1' advice={t('lastest-ideas')} />}

      <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12 max-sm:grid-cols-1">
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
