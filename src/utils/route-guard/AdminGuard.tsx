/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { type ReactElement } from 'react';
import { RoleName } from '@prisma/client';
import { api } from '@/utils/api';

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
  const { data: roleDataAdmin } = api.role.get.useQuery({ name: RoleName.ADMIN as ("ADMIN" | "USER" | "EXPERT" | "BACKOFFICE" | "CMS" | undefined)})

  if (status === 'loading') {
    return <Loader />;
  }
  if (status === 'unauthenticated') {
    router.push('/login').catch((err) => {
		console.error(err)
	});
  }
  if (data?.user.role !== roleDataAdmin) {
	router.push('/402').catch((err) => {
		console.error(err)
	})
  }

  return children
};

export default AdminGuard;
