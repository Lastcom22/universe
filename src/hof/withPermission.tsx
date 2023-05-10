import { api } from "@/utils/api";

export interface WithPermissionProps {
  checkPermission: (permission: string) => boolean;
}

const withPermission = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'checkPermission'>> => {
  const Component = ({ ...props }: Omit<P, 'checkPermission'>) => {
    
    const checkPermission = (permission: string) => {
      const {data} = api.users.isAuthorized.useQuery({permissionIdentifier: permission})
      return data
    };

    return <WrappedComponent {...(props as P)} checkPermission={checkPermission} />;
  };
  Component.displayName = 'withUploadFile';
  return Component;
};

export default withPermission;
