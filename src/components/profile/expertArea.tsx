/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useTranslations } from 'next-intl';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faCertificate, faCopy, faArrowRight, faComment, faThumbsUp, faRightLeft } from '@fortawesome/free-solid-svg-icons';
import CardCountIdeaStatus from '@/components/ui-component/CardCountIdeaStatus';
import CardSummaryIdeas from '@/components/ui-component/CardSummaryIdeas';
import Button from '@/components/ui-component/Button';
import withPermission from '@/hof/withPermission';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { Typography } from '@mui/material';
import ListIdeas from '../idea/ideaExpert';
import FlashMessage from '@/utils/flash-messages/messages';
import CardEvaluate from '../ui-component/CardSummaryIdeas/CardEvaluate';
import { type EdgeConfig } from '@/types/edge_config';
import type { Idea, LifeCycle } from '@prisma/client';
import Link from 'next/link';
import { useState } from 'react';

type ideaExpert = Idea & { status?: LifeCycle };

type LifecycleCounts = {
  [key: string]: number;
};

const ExpertArea = ({ setting }: { setting: EdgeConfig }) => {
  const t = useTranslations('ExpertArea');

  const router = useRouter();

  const { data: session } = useSession();
  const { data: userData } = api.users.get.useQuery({ id: session?.user.id! });

  const [openFlash, setOpenFlash] = useState(true);

  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 7);

  const { data: ideasData, isLoading: ideasIsLoading } = api.ideas.getIdeasExpert.useQuery();
  const { data: lifeCycleData, isLoading: lifeCycleIsLoading } = api.lifeCycle.getAllFromExpert.useQuery();

  const { data: lifeCycleHistoricData, isLoading: lifeCycleHistoricIsLoading } = api.lifeCycleHistoric.getAllFromExpert.useQuery();
  // get lf last week
  const lastLfHistoric = lifeCycleHistoricData?.filter((lf) => lf.createdAt > pastDate);

  // comments
  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAllCommentsExpert.useQuery();
  const lastComments = commentsData?.filter((comment) => comment.createdAt > pastDate);

  // ideaToUser
  const { data: ideaToUserData, isLoading: interactionsIsLoading } = api.historicVoted.getAllFromExpert.useQuery();
  const lastIdeaToUser = ideaToUserData?.filter((itu) => itu.createdAt > pastDate);

  if (!ideasData) return <>....</>;

  const { lastIdeas } = ideasData?.reduce(
    (acc, idea: ideaExpert) => {
      return {
        //get ideas last week
        lastIdeas: [...acc.lastIdeas, ...(idea.createdAt > pastDate ? [idea] : [])]
      };
    },
    { lastIdeas: [] as ideaExpert[] }
  ) || { lastIdeas: [] as ideaExpert[] };

  // iterate through lastIdeas and get the ideas that are also present in lastlfhistoric

  const ideaslfhistoric = ideasData?.filter((idea: ideaExpert) => lastLfHistoric?.find((hist) => hist.idea.id === idea.id));
  const ideasWithComments = ideasData?.filter((idea: ideaExpert) => lastComments?.find((comment) => comment.ideaId === idea.id));

  const ideasWithIteractions = ideasData?.filter((idea: ideaExpert) => lastIdeaToUser?.find((itu) => itu.idea.id === idea.id));

  const sortedLifeCycleData = lifeCycleData?.sort((a, b) => a.order - b.order);

  const lifecycleCounts =
    sortedLifeCycleData?.reduce((acc: LifecycleCounts, lifecycle) => {
      acc[lifecycle.name] = lifecycle._count.ideas;
      return acc;
    }, {} as LifecycleCounts) || [];

  const labels = Object.keys(lifecycleCounts);
  const dataPoints = Object.values(lifecycleCounts);

  ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

  // options bars
  const options = {
    indexAxis: 'y' as const,
    elements: {
      bar: {
        borderWidth: 2
      }
    },
    responsive: true,
    plugins: {
      title: {
        display: false
      }
    }
  };

  // data bars
  const data = {
    labels,
    datasets: [
      {
        label: 'Ideas por estados',
        data: dataPoints,
        borderColor: 'rgb(151, 151, 151)',
        backgroundColor: 'rgba(245, 245, 245)'
      }
    ]
  };

  const RouterRedirect = () => {
    router.push({ pathname: '/admin/expert-area', query: { search: 'true' } }).catch((err) => console.log(err));
  };
  const countIdeasReport = ideasData?.filter((x) => x.reportDuplicate).length ?? 0;

  if (ideasIsLoading || lifeCycleIsLoading || lifeCycleHistoricIsLoading || commentsIsLoading || interactionsIsLoading) {
    return <Loader />;
  }

  const totalIdeas = lastIdeas?.length ?? 0;
  const numIdeasStatusZero = lastIdeas?.filter((idea) => idea.status?.order === 0).length ?? 0;
  const percentIdeasStatusZero = totalIdeas > 0 ? (numIdeasStatusZero / totalIdeas) * 100 : 0;
  const roundedPercent = Math.round(percentIdeasStatusZero);

  return (
    <div>
      {((userData?.categories.length ?? 0) > 0 || (userData?.contests.length ?? 0) > 0) && (
        <>
          <div className="mr-5 flex w-full max-w-6xl flex-col p-2">
            <h1 className="mb-5 w-1/4 text-xl">{t('title')}</h1>
            <div className="bg-white p-3 shadow-md">
              <div>
                <Bar options={options} data={data} />
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                {lifeCycleData?.map((lifecycle) => (
                  <Link key={lifecycle.id} href={`/admin/expert-area?status=${lifecycle.name ?? ''}`}>
                    <CardCountIdeaStatus numIdeas={lifecycle._count.ideas} lifecycle={lifecycle} />
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex w-full justify-end p-3">
                <Button
                  label={t('tag-advance')}
                  onClick={() => void router.push('/admin/expert-area')}
                  classButton="rounded bg-secondary text-white text-xs"
                />
              </div>
            </div>
          </div>
          <div className="flex w-full max-w-6xl flex-row">
            <CardEvaluate
              icon={faCopy as IconProp}
              onClick={RouterRedirect}
              iconBtn={faArrowRight as IconProp}
              num={countIdeasReport}
              texBtn={t('ViewIdeasRepor')}
              textDes={t('TextIdeasReport')}
            />
          </div>
          <div className="my-5 ml-2">
            <Typography variant="h6">{t('txtInfoIdea')}</Typography>
          </div>
          <div className=" grid w-full max-w-6xl gap-3 sm:grid-cols-4">
            <CardSummaryIdeas
              icon={faCertificate as IconProp}
              numElements={totalIdeas}
              textSecondary={t('new-ideas')}
              textSecondaryLeft={false}
              hasInfoPercent={true}
              numPercent={roundedPercent}
              textPercent={t('of-total-ideas-received')}
            />

            <CardSummaryIdeas
              icon={faComment as IconProp}
              numElements={lastComments?.length}
              numIdeas={ideasWithComments.length}
              text={t('new-comments-on')}
              textSecondary={t('ideas')}
              textSecondaryLeft={false}
              hasInfoPercent={false}
            />

            <CardSummaryIdeas
              icon={faThumbsUp as IconProp}
              numElements={lastIdeaToUser?.length}
              numIdeas={ideasWithIteractions.length}
              text={t('new-votes-in')}
              textSecondary={t('ideas')}
              textSecondaryLeft={false}
              hasInfoPercent={false}
            />

            <CardSummaryIdeas
              icon={faRightLeft as IconProp}
              numElements={ideaslfhistoric.length}
              text={t('changed-state')}
              textSecondary={t('ideas')}
              textSecondaryLeft={true}
              hasInfoPercent={false}
            />
          </div>
          <div className="my-5 ml-2">
            <Typography variant="h6">{t('secctionIdea')}</Typography>
          </div>
          <div className="my-6 rounded-lg border-solid p-4">
            <FlashMessage open={openFlash} onClose={() => setOpenFlash(false)} severity="info" message={t('flashMessageExpert')} />
            <ListIdeas expert={true} setting={setting} />
          </div>
        </>
      )}
    </div>
  );
};

export default withPermission(ExpertArea);
