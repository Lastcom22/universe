import { ContestProps } from '../SideBarContestDetail';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ArticleWithTitle from '../ArticleWithTitle';
import AdviceTag from '../AdviceTag';
import { type Idea, type LifeCycleGroup, type LifeCycle } from '@prisma/client';
import IdeaComponent from '../Idea';
import { type IdeaView } from '../Idea';

const IdeasList = ({
  ideas,
  lifeCycleGroupData
}: {
  ideas: IdeaView[];
  lifeCycleGroupData: (LifeCycleGroup & {
    lifeCycle: LifeCycle[];
  })[] | undefined;
}) => {
  return (
    <>
      {ideas.map((idea) => {
        return (
          <>
            <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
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
  lifeCycleGroupData: (LifeCycleGroup & {
    lifeCycle: LifeCycle[];
  })[] | undefined;
}) => {
  const t = useTranslations('Contest');
  return (
    <>
      <ArticleWithTitle title={t('lastest-ideas-title')} />
      {!contest.ideas.length && <AdviceTag error_msg={t('lastest-ideas')} />}
      <IdeasList ideas={contest.ideas} lifeCycleGroupData={lifeCycleGroupData} />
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
