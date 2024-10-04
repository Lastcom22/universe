import UserCard from '@/components/ui-component/UserCard';
import { type EdgeConfig } from '@/types/edge_config';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import { Skeleton } from '@mui/material';

const CardManual = ({ settings }: { settings: EdgeConfig }) => {
  const router = useRouter();
  const t = useTranslations('Home.ranking');
  const { data: ranking, isLoading: loadingranking } = api.ranking.getAllInView.useQuery();

  if (loadingranking) {
    return (
      <div className="grid gap-x-4 gap-y-5 p-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {Array.from(new Array(4)).map((_, index) => (
          <div key={index}>
            <Skeleton variant="rectangular" width="100%" height={100} />
          </div>
        ))}
      </div>
    );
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

      <div className="mt-6 flex justify-end max-sm:mx-5">
        <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeUser')} onClick={handelClick} />{' '}
      </div>
    </>
  );
};

export default CardManual;
