import Loader from '@/components/ui-component/Loader';
import UserCard from '@/components/ui-component/UserCard';
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type EdgeConfig } from '@/types/edge_config';
import Button from '@/components/ui-component/Button';

const CardForPoints = ({ settings }: { settings: EdgeConfig }) => {
  const router = useRouter();
  const t = useTranslations('Home.ranking');
  const { data: user, isLoading: loadingUsers } = api.users.getUsersWithIdeas.useQuery();

  if (loadingUsers) {
    return <Loader />;
  }

  const handelClick = () => {
    void router.push(`/users/`);
  };

  return (
    <>
      <div className="grid gap-x-4 gap-y-5 p-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {user?.map((user) => (
          <UserCard key={user.id} user={user} setting={settings} />
        ))}
      </div>
      <div className="flex justify-end max-sm:mx-5 mt-6">
        <Button iconRight={faArrowRight as IconProp} classButton="justify-end" label={t('seeUser')} onClick={handelClick} />{' '}
      </div>
    </>
  );
};

export default CardForPoints;
