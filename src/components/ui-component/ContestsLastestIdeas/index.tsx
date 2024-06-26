import { type ContestProps } from '@/components/contest/DetailContest';
import { useTranslations } from 'next-intl';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { getUserLocaleMessages } from '@/utils/messages';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import IdeaComponent from '@/components/ui-component/Idea';
import { useMemo } from 'react';
import type { IdeaView } from '@/components/ui-component/Idea';
import Advice from '@/components/ui-component/Advice';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import Button from '../Button';
import Link from 'next/link';
import { type Tags } from '@prisma/client';

const IdeasList = ({
  ideas,
  setting,
  isWinner
}: {
  ideas: (IdeaView & { tag: Tags | null })[];
  setting: EdgeConfig;
  isWinner?: boolean;
}) => {
  return (
    <>
      {ideas.slice(0, 10).map((idea) => {
        return (
          <>
            <IdeaComponent key={`idea-${idea.id}`} winner={isWinner} idea={idea} settings={setting} />
          </>
        );
      })}
    </>
  );
};

export const ContestLastestIdeas = ({ contest, setting }: { contest: ContestProps; setting: EdgeConfig }) => {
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
        { winner: [], losser: [] } as { winner: (IdeaView & { tag: Tags | null })[]; losser: (IdeaView & { tag: Tags | null })[] }
      ),
    [contest]
  );

  return (
    <>
      {contest.endDate < now && (
        <div className="mb-5 pb-5">
          <ArticleWithTitle title={t('winner-idea-title')} />
          <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12 max-sm:grid-cols-1">
            <IdeasList ideas={contest.winningIdeas ?? []} isWinner setting={setting} />
          </div>
        </div>
      )}

      <ArticleWithTitle title={t('lastest-ideas-title')} />
      {!contest.ideas.length && (
        <Advice
          parentClassName="flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 p-5"
          className="flex-1"
          advice={t('lastest-ideas')}
        />
      )}

      <div className="grid w-full grid-cols-4 gap-x-4 gap-y-12 max-sm:grid-cols-1">
        <IdeasList ideas={classifiedIdeas.losser} setting={setting} />
      </div>
      {classifiedIdeas.losser.length >= 10 && (
        <div className="flex justify-end">
          <Link href={`/ideas?contestid=${contest.id}`}>
            <Button label={t('viewAllIdeas')} />
          </Link>
        </div>
      )}
    </>
  );
};

ContestLastestIdeas.messages = ['Contest', ...Layout.messages];

export default ContestLastestIdeas;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ContestLastestIdeas.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  return {
    props: {
      messages,
      setting
    }
  };
}
