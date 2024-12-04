/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { type LifeCycle } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Typography } from '@mui/material';

import { api } from '@/utils/api';
import CardCountIdeaStatus from '@/components/ui-component/CardCountIdeaStatus';
import CardSummaryIdeas from '@/components/ui-component/CardSummaryIdeas';
import Button from '@/components/ui-component/Button';
import withPermission from '@/hof/withPermission';
import FlashMessage from '@/utils/flash-messages/messages';
import { type EdgeConfig } from '@/types/edge_config';
import CardEvaluate from '../../ui-component/CardSummaryIdeas/CardEvaluate';
import ListIdeasExpert from '../../idea/ideaExpert';
import FiltersExpertArea from './FiltersExpertArea';

import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faCertificate, faCopy, faArrowRight, faComment, faThumbsUp, faRightLeft } from '@fortawesome/free-solid-svg-icons';


type LifecycleCounts = {
  [key: string]: number;
};

export type IFiltersExpertArea = {
  categories?: string[];
  status?: string[];
  contests?: string[];
};

const ExpertArea = ({ setting }: { setting: EdgeConfig }) => {
  const t = useTranslations('ExpertArea');
  const router = useRouter();

  const { data: session } = useSession();
  const { data: userData } = api.users.get.useQuery({ id: session!.user.id });

  const [openFlash, setOpenFlash] = useState(true);
  const [filters, setFilters] = useState<IFiltersExpertArea>({});
  const [status, setStatus] = useState<LifeCycle[]>([]);

  const { data: dataExpert, isLoading: dataExpertIsLoading } = api.ideas.getIdeasExpert.useQuery({ filters: filters });

  const sortedLifeCycleData = dataExpert?.lifeCycle.sort((a, b) => a.order - b.order);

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

  const totalIdeas = dataExpert?.lastIdeas.length ?? 0;
  const numIdeasStatusZero = dataExpert?.lastIdeas.filter((idea) => idea.status.order === 0).length ?? 0;

  const percentIdeasStatusZero = totalIdeas > 0 ? (numIdeasStatusZero / totalIdeas) * 100 : 0;
  const roundedPercent = Math.round(percentIdeasStatusZero);

  const RouterRedirect = () => {
    router.push({ pathname: '/admin/expert-area', query: { search: 'true' } }).catch((err) => console.log(err));
  };

  useEffect(() => {
    if (dataExpert?.lifeCycle && status.length === 0) {
      setStatus(dataExpert.lifeCycle);
    }
  }, [dataExpert]);

  return (
    <div>
      {((userData?.categories.length ?? 0) > 0 || (userData?.contests.length ?? 0) > 0) && (
        <>
          <FiltersExpertArea
            filters={filters}
            setFilters={setFilters}
            data={{ categories: userData?.categories, contests: userData?.contests, status: status }}
            setting={setting}
          />
          {dataExpertIsLoading ? (
            <p>Cargando...</p>
          ) : (
            <>
              <div className="mr-5 flex w-full max-w-6xl flex-col p-2">
                <h1 className="mb-5 w-1/4 text-xl">{t('title')}</h1>
                <div className="bg-white p-3 shadow-md">
                  <div>
                    <Bar options={options} data={data} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    {dataExpert?.lifeCycle.map((lifecycle) => (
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
                  num={dataExpert?.ideasReport ?? 0}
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
                  numElements={dataExpert?.lastComments ?? 0}
                  numIdeas={dataExpert?.uniqueIdeasWithComments ?? 0}
                  text={t('new-comments-on')}
                  textSecondary={t('ideas')}
                  textSecondaryLeft={false}
                  hasInfoPercent={false}
                />

                <CardSummaryIdeas
                  icon={faThumbsUp as IconProp}
                  numElements={dataExpert?.lastVotes ?? 0}
                  numIdeas={dataExpert?.uniqueIdeasWithVotes ?? 0}
                  text={t('new-votes-in')}
                  textSecondary={t('ideas')}
                  textSecondaryLeft={false}
                  hasInfoPercent={false}
                />
                <CardSummaryIdeas
                  icon={faRightLeft as IconProp}
                  numElements={dataExpert?.uniqueIdeasChangeStatus ?? 0}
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
                <ListIdeasExpert setting={setting} filtersExpertArea={filters}/>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default withPermission(ExpertArea);
