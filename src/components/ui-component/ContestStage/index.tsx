import type { ContestProps } from '../SideBarContestDetail';
import { useTranslations } from 'next-intl';

const ContestStage = ({ contest }: { contest: ContestProps }) => {
  const t = useTranslations('Contest');
  const now = new Date();
  const remainingTime = contest.endDate.getTime() - now.getTime();
  const remainingDays = remainingTime / 1000 / 60 / 60 / 24;
  const remainingHours = (remainingDays % 1 ) * 24;
  const remainingMinutes = (remainingHours % 1) * 60;
    


  return (
    <>
      <div className="mb-5 flex w-full flex-col rounded border bg-white shadow-md">
        <div className="flex-row p-5 ">
          <h1>titulo</h1>
        </div>

        {contest.startDate > now ? 'Planificado' : contest.startDate <= now && contest.endDate >= now ? 'Activo' : 'Finalizado'}

        <br/>

        {contest.startDate > now
          ? contest.startDate.toLocaleDateString('es-ES')
          : contest.startDate <= now && contest.endDate >= now
          ? (Math.trunc(remainingDays)+'días '+ Math.trunc(remainingHours)+ 'horas ' + Math.trunc(remainingMinutes)+ 'minutos')
          : contest.endDate.toLocaleDateString('es-ES')}

      </div>
    </>
  );
};

export default ContestStage;
