import { type NavItemType } from '@/types';

const pages: NavItemType = {
  id: 'withCms',
  type: 'group',
  children: [
    {
      id: 'program',
      title: 'El Programa',
      type: 'item',
      url: '/'
    },
    {
      id: 'intra',
      title: 'Intraemprendimiento',
      type: 'item',
      url: '/intrapreneurship'
    },
    {
      id: 'projects',
      title: 'Proyectos',
      type: 'item',
      url: '/'
    },
    {
      id: 'reports',
      title: 'Informes',
      type: 'item',
      url: '/'
    },
    {
      id: 'hub',
      title: 'Ideas Hub',
      type: 'item',
      url: '/ideation'
    }
  ]
};
export default pages;
