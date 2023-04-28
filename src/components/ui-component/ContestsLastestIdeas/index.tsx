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

const IdeasList = ({
  ideas,
  lifeCycleGroupData
}: {
  ideas: (IdeaToContest & {
    idea: Idea & {
        comments: Comment[];
        category: IdeaCategory;
        createdBy: User;
        status: LifeCycle;
        userInteractions: IdeaToUser[];
    };
})[];
  lifeCycleGroupData:
    | (LifeCycleGroup & {
        lifeCycle: LifeCycle[];
      })[]
    | undefined;
}) => {
  return (
    <>
      {ideas.sort((a,b) => {
        if (a.isWinner && b.isWinner) return 0
        if (a.isWinner) return -1
        if (b.isWinner) return 1
        return -1 
      }).map((idea) => {
        return (
          <>
            <IdeaComponent key={`idea-${idea.idea.id}`} winner={idea.isWinner} idea={idea.idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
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
  return (
    <>
      <ArticleWithTitle title={t('lastest-ideas-title')} />
      {!contest.ideas.length && <AdviceTag error_msg={t('lastest-ideas')} />}
      <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12">
        <IdeasList ideas={contest.ideas} lifeCycleGroupData={lifeCycleGroupData} />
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
