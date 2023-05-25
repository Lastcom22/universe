import { api } from '@/utils/api';
import { useCallback, useState } from 'react';
import { useSession } from 'next-auth/react';

export interface WithLanguageProps {
  getLanguageId: () => string;
}

const withLanguage = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'getLanguageId'>> => {
  const Component = ({ ...props }: Omit<P, 'getLanguageId'>) => {
    
    const { data: session, status } = useSession();
    const { data: details } = api.userDetails.get.useQuery({ userId: session?.user.id ?? '' });
    const { data: language } = api.language.getId.useQuery({ abbreviation: details?.language ?? 'en'});


    const getLanguageId = useCallback(() => {
      return language;
    }, [language]);

    return <WrappedComponent {...(props as P)} getLanguageId={getLanguageId} />;
  };
  Component.displayName = 'withLanguage';
  return Component;
};

export default withLanguage;
