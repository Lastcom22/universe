/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useTranslations } from 'next-intl';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import type { IdeaView } from '@/components/ui-component/Idea';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faMagnifyingGlass, faCertificate, faComment, faThumbsUp, faRightLeft } from '@fortawesome/free-solid-svg-icons';
import CardCountIdeaStatus from '@/components/ui-component/CardCountIdeaStatus';
import CardSummaryIdeas from '@/components/ui-component/CardSummaryIdeas';
import Button from '@/components/ui-component/Button';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';

const ExpertArea = ({ }: WithPermissionProps) => {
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

  const { lifecycles, lastIdeas } = ideasData?.[0].reduce(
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

  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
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

  // options doughnut
  const optionsCircle = {
    cutout: '90%',
    plugins: {
      legend: {
        display: false
      }
    }
  };

  // data doughnut
  const dataCircle = {
    labels: ['Orange', 'Grey'],
    datasets: [
      {
        label: 'Sin evaluar',
        data: [85, 15],
        backgroundColor: ['rgb(229, 90, 0)', 'rgb(203, 203, 203)'],
        hoverOffset: 4
      }
    ]
  };

  if (ideasIsLoading || lifeCycleIsLoading || lifeCycleHistoricIsLoading || commentsIsLoading || interactionsIsLoading) {
    return <Loader />;
  }
  return (
    <>
      {(userData?.categories.length ?? 0) > 0 && (
        <>
          <div className="mr-5 flex w-full max-w-6xl flex-col p-2">
            <h1 className="mb-5 w-1/4 text-xl">{t('title')}</h1>
            <div className="bg-white p-3 shadow-md">
              <div>
                <Bar options={options} data={data} />
              </div>
              <div className="mt-5 flex">
                {lifeCycleData?.map((lifecycle) => {
                  return <CardCountIdeaStatus key={lifecycle.id} numIdeas={lifecycle.ideas.length} lifecycle={lifecycle} />;
                })}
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
            <div className="m-1 flex w-1/3 flex-col rounded border bg-white py-3 shadow-md">
              <div className="flex h-[80%] flex-row">
                <div className="m-2 w-1/3">
                  <Doughnut options={optionsCircle} data={dataCircle} />
                </div>
                <div className="m-2 w-2/3">
                  <p className="text-xl">
                    <b>0</b>
                  </p>
                  <p className="text-xl text-secondary">{t('untested-ideas')}</p>
                </div>
              </div>
              <div className="mt-4 flex w-full flex-row justify-end p-3">
                <Button label={t('test')} classButton="rounded bg-secondary text-white text-xs" />
              </div>
            </div>

            <div className="m-1 flex w-1/3 flex-col rounded border bg-white py-3 shadow-md">
              <div className="flex h-[80%] flex-row">
                <div className="m-2">
                  <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} size="xl" className="ml-auto" />
                </div>
                <div className="m-2">
                  <p className="text-xl">
                    <b>0</b>
                  </p>
                  <p className="text-xl text-secondary">{t('idea-suggestions')}</p>
                </div>
              </div>
              <div className="mt-4 flex w-full flex-row items-end justify-end p-3">
                <Button label={t('review')} classButton="rounded bg-secondary text-white text-xs" />
              </div>
            </div>
          </div>

          <div className="flex w-full max-w-6xl flex-row">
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
        </>
      )}
    </>
  );
};

export default withPermission(ExpertArea);
