import UserCard from '@/components/ui-component/UserCard';
import { type EdgeConfig } from '@/types/edge_config';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';

const CardManual = ({ settings }: {settings: EdgeConfig }) => {
  const router = useRouter();
  const t = useTranslations('Home.ranking');
  const { data: ranking, isLoading: loadingranking } = api.ranking.getAllInView.useQuery();

  if (loadingranking) {
    return <Loader />;
  }

  const handelClick = () => {
    void router.push(`/users/`);
  };
  return (
    <>
      <div className="grid gap-x-4 gap-y-5 p-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {ranking?.map((user) => (
          <UserCard key={user.user.id} user={user.user} setting={settings} />
        ))}
      </div>

      <div className="flex justify-end max-sm:mx-5 mt-6">
        <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeUser')} onClick={handelClick} />{' '}
      </div>
    </>
  );
};

export default CardManual;
