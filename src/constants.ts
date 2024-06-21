import { type ReactElement } from 'react';

export type LAYOUT_OPTIONS = 'widgets' | 'main' | 'minimal' | 'noauth' | 'cms' | 'withoutMenu' | 'analytics' | 'pages' | 'pageWithMenu';

export const LAYOUT = {
  widgets: 'widgets',
  main: 'main',
  noauth: 'noauth',
  pages: 'pages',
  pageWithMenu: 'pageWithMenu',
  base: 'base',

  minimal: 'minimal',
  cms: 'cms',
  withoutMenu: 'withoutMenu',
  analytics: 'analytics'
};

export interface Props {
  children: ReactElement;
  variant?: string;
  guard?: string;
  requiredUser?: boolean;
  namePage?: string;  
  fullWidth?: boolean;
}

export const GUARDS = {
  CMS: 'cms',
  BACKOFFICE: 'backoffice',
  ADMIN: 'admin',
  AUTH: 'auth',
  Analytics: 'analytics',
  DASHBOARD: 'dashboard',
  EXPERT: 'expert',
  GUEST: 'GUEST',
  PAGES: 'pages',
  REPOSITORIES: 'repositories',
  SimplePage: 'simplePage'
};
