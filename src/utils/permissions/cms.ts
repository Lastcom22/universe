import { type RoleName } from '@prisma/client';

export const isAuthorizedForCms = ({ role }: { role?: RoleName }) => {
    if(!role) return false;

    const authorizedRoles = new Set<RoleName>(['BACKOFFICE', 'USER', 'ADMIN']);
    return authorizedRoles.has(role);
  };
