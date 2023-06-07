import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import Loader from '@/components/ui-component/Loader';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';

const Ideation = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('Ideation');

  const { data, isLoading } = api.ideas.getAll.useQuery({ take: 4 });

  const [ideas] = isLoading ? [[], 0] : data ?? [[], 0];

  const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  const isAllowedToCreate = checkPermission('create_idea');
  
  if (isLoading || lifeCycleGroupIsLoading) {
    return <Loader />;
  }


  return (
      <div className="w-full max-w-6xl lg:text-black">
        {isAllowedToCreate && <div className="mt-4 flex w-full justify-end gap-5">
          <Link href={`/ideas/create`}>
            <Button classButton="text-white" label={t('create_idea')} />
          </Link>
        </div>}
        <h1 className=''>{t('most_recent')}</h1>
        <div className="mt-8 flex w-full gap-5 ">
          <SearchList filteredIdeas={ideas} lifeCycleGroupData={lifeCycleGroupData} />
        </div>
        <div className="mt-4 flex w-full justify-end gap-5 ">
          <Link className='max-sm:my-2' href={`/ideas`}>
            <Button classButton="text-white" label={t('view_more_ideas')} />
          </Link>
        </div>
      </div>
  );
};

export default withPermission(Ideation);
