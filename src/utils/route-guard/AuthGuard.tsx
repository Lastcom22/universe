import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { type ReactElement } from 'react';

export type GuardProps = {
  children: ReactElement | null;
};

// ==============================|| AUTH GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
const AuthGuard = ({ children }: GuardProps) => {
  const { status, data } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return <Loader />;
  }
  if (status === 'unauthenticated' || data?.user.isBlocked || !data?.user.confirmed) {
    router.push('/login').catch((err) => {
      console.error(err);
    });
    return null
  }

  return children;
};

export default AuthGuard;
