import { api } from '@/utils/api';
import { useCallback, useState } from 'react';
import { useSession } from 'next-auth/react';

export interface WithLanguageProps {
  getLanguageId: () => string;
}

const withLanguage = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'getLanguageId'>> => {
  const Component = ({ ...props }: Omit<P, 'getLanguageId'>) => {
    const [languageId, setLanguageId] = useState<string>('');
    const { data: session, status } = useSession();

    const getLanguageId = useCallback(async () => {
      if (languageId) return languageId;

      if (session?.user) {
        const details = api.userDetails.get.useQuery({ userId: session.user.id });
        const userLocale = details.data?.language || 'en';

        const language = api.language.getId.useQuery({ abbreviation: userLocale });
        setLanguageId(language.data ?? '');
        return language.data ?? '';
      }
    }, []);

    return <WrappedComponent {...(props as P)} getLanguageId={getLanguageId} />;
  };
  Component.displayName = 'withLanguage';
  return Component;
};

export default withLanguage;
