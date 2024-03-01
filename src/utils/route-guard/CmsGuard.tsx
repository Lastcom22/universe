/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { type ReactElement } from 'react';
import { RoleName } from '@prisma/client';
import { api } from '@/utils/api';
import { type EdgeConfig } from '@/types/edge_config';

export type GuardProps = {
  children: ReactElement | null;
};

// ==============================|| AUTH GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
const CmsGuard = ({ children }: GuardProps) => {
  const { status, data } = useSession();
  const router = useRouter();
  const { data: roles } = api.role.getAll.useQuery();

  const settings = children?.props.settings as EdgeConfig;

  if (status === 'loading' || typeof roles === 'undefined') {
    return <Loader />;
  }

  if (settings.cms.innovation_portal_level === 'false') {
    router.push('/404').catch((err) => {
      console.error(err);
    });
    return null;
  }

  if (status === 'unauthenticated' || (data && (data?.user.isBlocked || !data?.user.confirmed))) {
    router.push('/login').catch((err) => {
      console.error(err);
    });
    return null;
  }
  const allowedRoles: RoleName[] = [RoleName.BACKOFFICE, RoleName.CMS, RoleName.ADMIN];
  if (
    !roles
      .filter((r) => allowedRoles.includes(r.name))
      .map((r) => r.id)
      .includes(data?.user.role?.id ?? '')
  ) {
    router.push('/402').catch((err) => {
      console.error(err);
    });
    return null;
  }

  return children;
};

export default CmsGuard;
