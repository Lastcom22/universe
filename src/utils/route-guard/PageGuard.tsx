/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useRouter } from 'next/router';
// project imports
import Loader from '@/components/ui-component/Loader';
import { useSession } from 'next-auth/react';
import { type ReactElement } from 'react';
import { type EdgeConfig } from '@/types/edge_config';

export type GuardProps = {
  children: ReactElement | null;
};

// ==============================|| PagesGuard GUARD ||============================== //

/**
 * Authentication guard for routes
 * @param {PropTypes.node} children children element/node
 */
const PagesGuard = ({ children }: GuardProps) => {
  const { status, data } = useSession();
  const router = useRouter();

  const settings = children?.props.settings as EdgeConfig;
  const publicAcces = settings.cms.cms_page_level_public_access === 'true';

  if (status === 'loading') {
    return <Loader />;
  }

  if ((status === 'unauthenticated' && !publicAcces) || (data && (data?.user.isBlocked || !data?.user.confirmed))) {
    router.push('/login').catch((err) => {
      console.error(err);
    });
    return null;
  }

  return children;
};

export default PagesGuard;
