import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { type ReactElement } from 'react';
import { type EdgeConfig } from '@/types/edge_config';

export type GuardProps = {
  children: ReactElement | null;
  requiredUser?: boolean;
  settings?: EdgeConfig;
};

// ==============================|| AUTH GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
const AuthGuard = ({ children, requiredUser, settings }: GuardProps) => {
  const { status, data } = useSession();
  const router = useRouter();


  if (status === 'loading') {
    return <Loader />;
  }

  const publicAccessValue = settings?.login.portal_public_access === 'true';

  if (requiredUser && !data?.user) {
    router.replace('/login').catch((err) => {
      console.error(err);
    });
    return null;
  }

  if ((status === 'unauthenticated' || data?.user.isBlocked || !data?.user.confirmed) && !publicAccessValue) {
    router.push('/login').catch((err) => {
      console.error(err);
    });
    return null;
  }

  return children;
};

export default AuthGuard;
