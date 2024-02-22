import { type NavItemType } from '@/types';

const pages: NavItemType = {
  id: 'ideas',
  type: 'group',
  children: [
    {
      id: 'explore',
      title: 'Explorar Ideas',
      type: 'item',
      url: '/ideas'
    },
    {
      id: 'concursos',
      title: 'Concursos',
      type: 'item',
      url: '/contests'
    },

    {
      id: 'room',
      title: 'Salas',
      type: 'item',
      url: '/rooms'
    },
    {
      id: 'users',
      title: 'Usuarios',
      type: 'item',
      url: '/users'
    },
    {
      id: 'how-it-works',
      title: '¿Cómo Funciona?',
      type: 'item',
      url: '/faq'
    }
  ]
};
export default pages;
