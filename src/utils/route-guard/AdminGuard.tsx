/* eslint-disable @typescript-eslint/no-unsafe-assignment */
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
  const { data: roleDataAdmin } = api.role.get.useQuery({ name: RoleName.ADMIN })

  if (!roleDataAdmin) {
    router.push("/500").catch((err) => {
      console.error(err)
    })
  }
  if (status === 'loading') {
    return <Loader />;
  }
  if (status === 'unauthenticated') {
    router.push('/login').catch((err) => {
		console.error(err)
	});
  }
  if (data?.user.role?.id !== roleDataAdmin?.id) {
	router.push('/402').catch((err) => {
		console.error(err)
	})
  }

  return children
};

export default AdminGuard;
