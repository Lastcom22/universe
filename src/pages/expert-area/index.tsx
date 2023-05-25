import { type ReactElement, lazy, useState, Suspense, useMemo } from 'react';
import { useSession } from 'next-auth/react';

import Layout from '@/layout/index';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getUserLocaleMessages } from '@/utils/messages';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { IdeaView} from '@/components/ui-component/Idea';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import Button from '@/components/ui-component/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faCertificate, faComment, faThumbsUp, faRightLeft } from '@fortawesome/free-solid-svg-icons';
import {  LifeCycleHistoric } from '@prisma/client';

const ExpertArea = () => {
  const t = useTranslations('ExpertArea');
  const pastDate = new Date()
  pastDate.setDate(pastDate.getDate() - 7)

  const { data: ideasData, isLoading: ideasIsLoading } = api.ideas.getAll.useQuery();
  const { data: lifeCycleData, isLoading: lifeCycleIsLoading } = api.lifeCycle.getAll.useQuery();
  
  const { data: lifeCycleHistoricData, isLoading: lifeCycleHistoricIsLoading } = api.lifeCycleHistoric.getAll.useQuery();
  // get lf last week
  const lastLfHistoric = lifeCycleHistoricData?.filter((lf) => lf.createdAt > pastDate); 

  // comments
  const { data: commentsData, isLoading: commentsIsLoading } = api.comment.getAll.useQuery();
  const lastComments = commentsData?.filter((comment) => comment.createdAt > pastDate); 
  console.log(lastComments)

   // comments
   const { data: interactionsData, isLoading: interactionsIsLoading } = api.comment.getAll.useQuery();
   const lastInteractions = interactionsData?.filter((interaction) => interaction.createdAt > pastDate);

  const {lifecycles, lastIdeas} = ideasData?.[0].reduce((acc, idea: IdeaView) => {
    
    return {
      // get lifecycles ideas
      lifecycles: [...acc.lifecycles, idea.status.name], 
      //get ideas last week
      lastIdeas: [...acc.lastIdeas, ...(idea.createdAt > pastDate ? [idea]:[])],
    }
  }, { lifecycles: [] as string[], lastIdeas: [] as IdeaView[] }) || { lifecycles: [] as string[], lastIdeas: [] as IdeaView[] }

  

 // get array ideasId has been changed last week
 // iterate through lastIdeas and get the ideas that are also present in lastlfhistoric
 
  const ideaslfhistoric = lastIdeas?.filter((idea:IdeaView) => lastLfHistoric?.find(hist=> hist.idea.id === idea.id));
  const numNewCommentsIdeas = lastIdeas?.filter((idea:IdeaView) => lastLfHistoric?.find(hist=> hist.idea.id === idea.id));


//   console.log(ideasChangeStatus)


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
        data: lifeCycleData?.map((lf) =>  lf.ideas.length ),
        borderColor: 'rgb(151, 151, 151)',
        backgroundColor: 'rgba(245, 245, 245)'
      }
    ]
  };

  // options doughnut
  const optionsCircle = {
    cutout: "90%",
    plugins: {
        legend: {
            display: false
        },
    }
  }

  // data doughnut
  const dataCircle = {
    labels: [
      'Orange',
      'Grey',
    ],
    datasets: [{
      label: 'Sin evaluar',
      data: [85, 15],
      backgroundColor: [
        'rgb(229, 90, 0)',
        'rgb(203, 203, 203)',
      ],
      hoverOffset: 4,
    }]
  };


  if (ideasIsLoading || lifeCycleIsLoading) {
    return <Loader />;
  }

  return (
    <>
      
      <div className="mr-5 flex w-full max-w-6xl flex-col p-2">
        <h1 className="mb-5 w-1/4 text-xl">{t('title')}</h1>
        <div className="bg-white shadow-md p-3">
            <div>
                <Bar options={options} data={data} />
            </div>
            <div className='flex mt-5'>
            {lifeCycleData?.map((lifecycle) => {
            return (
                <div key={`lf-${lifecycle.id}`} className="flex flex-row rounded border shadow-md w-1/4 bg-white py-3 m-1">
                    <div className='m-2'>
                        <NameWithInitial name={lifecycle.name.toUpperCase() || ''} onlyInitial={true} />
                    </div>
                    <div className='m-2'>
                        <p><b>{lifecycle.ideas.length}</b> ideas en estado <span className='text-primary'>{lifecycle.name}</span></p>
                    </div>
                 
                </div>
                );
            })}
            </div>
            <div className="mt-4 p-3 flex w-full justify-end">
                <Button label={t("tag-advance")} classButton="rounded bg-secondary text-white text-xs" />
            </div>
        </div>
      </div>

      <div className="flex flex-row w-full max-w-6xl">

        <div className="flex flex-col rounded border shadow-md w-1/3 bg-white py-3 m-1">
            <div className="flex flex-row h-[80%]">
                <div className='m-2 w-1/2'>
                    <Doughnut options={optionsCircle} data={dataCircle}/>
                </div>
                <div className='m-2 w-1/2'>
                    <b>23</b>
                    <p>ideas sin evaluar</p>
                </div>
            </div> 
            <div className="flex flex-row mt-4 p-3 w-full justify-end">
                <Button label={t("tag-advance")} classButton="rounded bg-secondary text-white text-xs" />
            </div>
        </div>

        <div className="flex flex-col rounded border shadow-md w-1/3 bg-white py-3 m-1">
            <div className="flex flex-row h-[80%]">
                <div className='m-2'>
                <FontAwesomeIcon icon={faMagnifyingGlass} size="lg" className="ml-auto" />
                </div>
                <div className='m-2'>
                    <b>0</b>
                    <p>sugerencias de ideas</p>
                </div>
            </div> 
            <div className="flex flex-row mt-4 p-3 w-full justify-end items-end">
                <Button label={t("tag-advance")} classButton="rounded bg-secondary text-white text-xs" />
            </div>
        </div>
        
      </div>


      <div className="flex flex-row w-full max-w-6xl">
        <div className="flex flex-row rounded border shadow-md w-1/4 bg-white py-3 m-1">
            <div className='m-3'>
                <p className="my-1">
                    <b><FontAwesomeIcon icon={faCertificate} size="sm"/> {lastIdeas?.length} </b>
                    <span className='text-primary'> Ideas nuevas</span>
                </p>
                <p className='text-primary text-xs'>0% del total de ideas recibidas</p>
            </div>
            
        </div>
        <div className="flex flex-row rounded border shadow-md w-1/4 bg-white py-3 m-1">
            
            <div className='m-2'>
                <p className="my-1">
                    <b><FontAwesomeIcon icon={faComment} size="sm"/> 0 </b> 
                    Comentarios nuevos en 0 <span className='text-primary'>Ideas</span>
                </p>
            </div>
            
        </div>
        <div className="flex flex-row rounded border shadow-md w-1/4 bg-white py-3 m-1">
            
            <div className='m-2'>
                <p className="my-1">
                    <b><FontAwesomeIcon icon={faThumbsUp} size="sm"/> 0 </b> 
                    Votos nuevos en 0 <span className='text-primary'>Ideas</span></p>
            </div>
            
        </div>
        <div className="flex flex-row rounded border shadow-md w-1/4 bg-white py-3 m-1">
            
            <div className='m-2'>
                <p className="my-1">
                    <b><FontAwesomeIcon icon={faRightLeft} size="sm"/> {ideaslfhistoric.length} </b>
                    <span className='text-primary'></span> han cambiado de estado</p>
            </div>
            
        </div>
      </div>
    </>
  );
};

ExpertArea.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

ExpertArea.messages = ['ExpertArea', ...Layout.messages];

export default ExpertArea;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ExpertArea.messages);

  return {
    props: {
      messages
    }
  };
}
