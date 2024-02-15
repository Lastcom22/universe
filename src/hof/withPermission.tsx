import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';

export interface WithPermissionProps {
  checkPermission: (permission: string) => boolean;
}

const withPermission = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'checkPermission'>> => {
  const Component = ({ ...props }: Omit<P, 'checkPermission'>) => {
    const { data: session } = useSession();

    const checkPermission = (permission: string) => {
      if (!session) {
        return undefined;
      }
      const { data } = api.users.isAuthorized.useQuery({ permissionIdentifier: permission });
      return data;
    };

    return <WrappedComponent {...(props as P)} checkPermission={checkPermission} />;
  };
  Component.displayName = 'withPermission';
  return Component;
};

export default withPermission;
