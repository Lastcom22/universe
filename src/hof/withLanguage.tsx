import { useCallback } from 'react';
import useUserLanguage from '@/hooks/useUserLanguage';

export interface WithLanguageProps {
  getLanguageId: () => string;
}

const withLanguage = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'getLanguageId'>> => {
  const Component = ({ ...props }: Omit<P, 'getLanguageId'>) => {
    const [language, abbreviation] = useUserLanguage()
    const getLanguageId = useCallback(() => {
      return language;
    }, [language]);

    return <WrappedComponent {...(props as P)} getLanguageId={getLanguageId} />;
  };
  Component.displayName = 'withLanguage';
  return Component;
};

export default withLanguage;
