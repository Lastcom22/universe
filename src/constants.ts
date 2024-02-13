import { type ReactElement } from 'react';

export type LAYOUT_OPTIONS = 'widgets' | 'main' | 'minimal' | 'noauth' | 'cms' | 'withoutMenu' | 'analytics' | 'metabo';

export const LAYOUT = {
  widgets: 'widgets',
  main: 'main',
  noauth: 'noauth',

  minimal: 'minimal',
  cms: 'cms',
  metabo: 'metabo',
  withoutMenu: 'withoutMenu',
  analytics: 'analytics'
};

export interface Props {
  children: ReactElement;
  variant?: string;
  guard?: string;
  requiredUser?: boolean;
}

export const GUARDS = {
  CMS: 'cms',
  BACKOFFICE: 'backoffice',
  ADMIN: 'admin',
  AUTH: 'auth',
  Analytics: 'analytics',
  DASHBOARD: 'dashboard',
  EXPERT: 'expert'
};
