/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession, signOut } from 'next-auth/react';
import { type ReactElement } from 'react';
import { type EdgeConfig } from '@/types/edge_config';

export type GuardProps = {
  children: ReactElement | null;
  requiredUser?: boolean;
};

// ==============================|| AUTH GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
const AuthGuard = ({ children, requiredUser }: GuardProps) => {
  const { status, data: session } = useSession();
  const router = useRouter();
  const settings = children?.props.settings as EdgeConfig;

  if (status === 'loading') {
    return <Loader />;
  }

  const publicAccessValue = settings?.login.portal_public_access === 'true';

  if (requiredUser && !session?.user) {
    router.replace('/login').catch((err) => {
      console.error(err);
    });
    return null;
  }

  if (status === 'unauthenticated' && !publicAccessValue) {
    // Usuario no autenticado, redirigir al login
    router.push('/login').catch((err) => {
      console.error(err);
    });
    return null;
  } else if (session && (session.user.isBlocked || !session.user.confirmed)) {
    // Usuario autenticado pero bloqueado o no confirmado
    signOut({ callbackUrl: '/login' }).catch((err) => {
      console.error(err);
    }); // Cierra la sesión y redirige al login
    return null;
  }

  return children;
};

export default AuthGuard;
