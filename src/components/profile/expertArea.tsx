/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useTranslations } from 'next-intl';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { IdeaView } from '@/components/ui-component/Idea';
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

const ExpertArea = ({ setting }: { setting: EdgeConfig }) => {
  const t = useTranslations('ExpertArea');

  const router = useRouter();

  const { data: session } = useSession();
  const { data: userData } = api.users.get.useQuery({ id: session?.user.id! });

  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 7);

  const { data: ideasData, isLoading: ideasIsLoading } = api.ideas.getAll.useQuery();
  const { data: lifeCycleData, isLoading: lifeCycleIsLoading } = api.lifeCycle.getAll.useQuery();

  const { data: lifeCycleHistoricData, isLoading: lifeCycleHistoricIsLoading } = api.lifeCycleHistoric.getAll.useQuery();
  // get lf last week
  const lastLfHistoric = lifeCycleHistoricData?.filter((lf) => lf.createdAt > pastDate);

  // comments
  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAll.useQuery();
  const lastComments = commentsData?.filter((comment) => comment.createdAt > pastDate);

  // ideaToUser
  const { data: ideaToUserData, isLoading: interactionsIsLoading } = api.comment.getAll.useQuery();
  const lastIdeaToUser = ideaToUserData?.filter((itu) => itu.createdAt > pastDate);

  if (!ideasData) return <>....</>;

  const { lifecycles, lastIdeas } = ideasData[0]?.reduce(
    (acc, idea: IdeaView) => {
      return {
        // get lifecycles ideas
        lifecycles: [...acc.lifecycles, idea.status?.name ?? ''],
        //get ideas last week
        lastIdeas: [...acc.lastIdeas, ...(idea.createdAt > pastDate ? [idea] : [])]
      };
    },
    { lifecycles: [] as string[], lastIdeas: [] as IdeaView[] }
  ) || { lifecycles: [] as string[], lastIdeas: [] as IdeaView[] };

  // iterate through lastIdeas and get the ideas that are also present in lastlfhistoric

  const ideaslfhistoric = lastIdeas?.filter((idea: IdeaView) => lastLfHistoric?.find((hist) => hist.idea.id === idea.id));
  const ideasWithComments = lastIdeas?.filter((idea: IdeaView) => lastComments?.find((comment) => comment.idea.id === idea.id));

  const ideasWithIteractions = lastIdeas?.filter((idea: IdeaView) => lastIdeaToUser?.find((itu) => itu.idea.id === idea.id));

  //const ideasUserCategory = ideasData?.[0].filter((idea: IdeaView) => userData?.categories?.find((category) => category.id === idea.categoryId));

  const labels = Array.from(new Set(lifecycles));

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
        data: lifeCycleData?.map((lf) => lf.ideas.length),
        borderColor: 'rgb(151, 151, 151)',
        backgroundColor: 'rgba(245, 245, 245)'
      }
    ]
  };

  const RouterRedirect = () => {
    router.push({ pathname: '/admin/expert-area', query: { search: 'true' } }).catch((err) => console.log(err));
  };
  const countIdeasReport = ideasData[0]?.filter((x) => x.reportDuplicate).length ?? 0;

  if (ideasIsLoading || lifeCycleIsLoading || lifeCycleHistoricIsLoading || commentsIsLoading || interactionsIsLoading) {
    return <Loader />;
  }
  return (
    <>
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
                  <CardCountIdeaStatus key={lifecycle.id} numIdeas={lifecycle.ideas.length} lifecycle={lifecycle} />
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
              numElements={lastIdeas?.length}
              textSecondary={t('new-ideas')}
              textSecondaryLeft={false}
              hasInfoPercent={true}
              numPercent={0}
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
            <FlashMessage open={true} severity="info" title={t('flashMessageExpert')} />
            <ListIdeas expert={true} setting={setting}/>
          </div>
        </>
      )}
    </>
  );
};

export default withPermission(ExpertArea);
