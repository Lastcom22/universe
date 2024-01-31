/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { User, Idea, UserDetails } from '@prisma/client';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import Loader from '@/components/ui-component/Loader';
import { Divider } from '@mui/material';
import IdeaComponent from '../../Idea';

export interface UserCardProps {
  user: User & {
    ideas: Idea[];
    details: UserDetails | null;
  };
}

const IdeaImplantadaWidget = () => {
  const t = useTranslations('Home');
  const { data, isLoading } = api.ideas.getAll.useQuery();
  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const [ideas] = isLoading ? [[], 0] : data ?? [[], 0];

  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }

  return (
    <div className='mb-6'>
      <h3 className="mt-6 max-sm:mx-2">{t('IdeaImplantada')}</h3>
      <Divider />
      <div className="w-full grid grid-cols-1 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0 gap-y-12">
        {ideas
          ?.filter((idea) => idea.status.name.toLowerCase().includes('implantado') || idea.status.name.toLowerCase().includes('implantato') || idea.status.name.toLowerCase().includes('implanted'))
          .map((idea) => (
            <div key={idea.id} className="m-3">
              <IdeaComponent idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
            </div>
          ))}
      </div>
    </div>
  );
};

export default IdeaImplantadaWidget;