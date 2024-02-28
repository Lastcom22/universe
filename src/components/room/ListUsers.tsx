import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import BreadcrumbsIdea from '../ui-component/Breadcrumbs';
import { useState, useEffect } from 'react';
import CardUserRoom from '../ui-component/UserCard/CardUserRoom';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { RoomAccess } from '@prisma/client';
import NotAuthorized from '../ui-component/NotAuthorized';
import { useSession } from 'next-auth/react';
import { type EdgeConfig } from '@/types/edge_config';


const ListUsers = ({setting, toggleToast, checkPermission }: {setting: EdgeConfig} & WithSnackbarProps & WithPermissionProps & WithLanguageProps ) => {
  const router = useRouter();
  const { data: userSession } = useSession();

  const roomId = router.query.id as string;
  const { data: roomData, isLoading, refetch } = api.room.get.useQuery({ id: roomId });
  const { data: meUser, isLoading: isLoadingUser } = api.users.me.useQuery();

  const [users, setUsers] = useState(roomData?.users);

  const isAllowed = checkPermission('create_room');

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


 const canAccessRoom = () => {
   
    if (!userSession) {
      return false;
    }
    const userInRoom = roomData?.users.some((roomUs)=> roomUs.id === userSession.user.id);
  
    if (roomData.access === RoomAccess.DIRECT || isAllowed || userInRoom) {
        return true;
    }
  
    if (roomData.access === RoomAccess.PETITION) {
      return userInRoom;
    }
  
    return false;
  };
  
  if (!canAccessRoom()) {
    return <NotAuthorized />;
  }
 

  return (
    <>
      <div className="w-full">
        <BreadcrumbsIdea />
        <div className='grid grid-cols-4 gap-x-4 my-5 gap-y-12 max-sm:grid-cols-1'>
          {users?.map((user) => {
            return <CardUserRoom 
            settings={setting}
            key={`user-${user.id}`} 
            user={user} 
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
