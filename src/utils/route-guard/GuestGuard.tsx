import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { type ReactElement } from 'react';

export type GuardProps = {
  children: ReactElement | null;
};

/**
 * Guest guard for routes having no auth required
 * @param {ReactPropTypes.node} children children element/node
 */
const GuestGuard = ({ children }: GuardProps) => {
  const { status, data } = useSession();
  const router = useRouter();

  if (status === 'loading') return <Loader />;

  if (status === 'authenticated' && !data.user.isBlocked && data?.user.confirmed) {
    router.push('/').catch((err) => {
      console.error(err);
    });
    return null;
  }

  return children;
};

export default GuestGuard;
