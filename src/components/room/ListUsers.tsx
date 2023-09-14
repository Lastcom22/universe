import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import { useState, useEffect } from 'react';
import CardUserRoom from '../ui-component/UserCard/CardUserRoom';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';


const ListUsers = ({ toggleToast, checkPermission }: WithSnackbarProps & WithPermissionProps & WithLanguageProps ) => {
  const router = useRouter();

  const roomId = router.query.id as string;
  const { data: roomData, isLoading, refetch } = api.room.get.useQuery({ id: roomId });
  const { data: meUser, isLoading: isLoadingUser } = api.users.me.useQuery();

  const [users, setUsers] = useState(roomData?.users);

  const isAllowed = checkPermission('deleteUser_room');

  useEffect(() => {
    if (!isLoading && roomData) {
      setUsers(roomData.users);
    }
  }, [isLoading, roomData]);

  if (isLoading || isLoadingUser) {
    return <Loader />;
  }
  if (!roomData) {
    toggleToast('error_getting_room');
    return null;
  }

 

  return (
    <>
      <div className="w-full">
        <BreadcrumbsIdea />
        <div className='grid grid-cols-4 gap-x-4 my-5 gap-y-12 max-sm:grid-cols-1'>
          {users?.map((user) => {
            return <CardUserRoom 
            key={`user-${user.id}`} 
            user={user} 
            isUserRoom={true} 
            meUser={user.id === meUser?.id} 
            idRoom={roomId}
            checkPermissionAd={isAllowed}
             refetch={async () => {
              await refetch();
            }}
             />
          })}
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withPermission(withLanguage(ListUsers)));
