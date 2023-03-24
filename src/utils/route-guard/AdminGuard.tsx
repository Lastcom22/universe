import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { type ReactElement } from 'react';
import { Role } from '@prisma/client';

export type GuardProps = {
	children: ReactElement | null;
  };

// ==============================|| AUTH GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
const AdminGuard = ({ children }: GuardProps) => {
  const { status, data } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return <Loader />;
  }
  if (status === 'unauthenticated') {
    router.push('/login').catch((err) => {
		console.error(err)
	});
  }
  console.log(data?.user)
  if (data?.user.role !== Role.ADMIN) {
	router.push('/unauthorized').catch((err) => {
		console.error(err)
	})
  }

  return children
};

export default AdminGuard;
