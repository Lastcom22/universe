import { env } from '@/env.mjs';
import { type NavItemType } from '@/types';

const disabledRoom = env.NEXT_PUBLIC_CONFIG_DISABLED_ROOMS === 'true';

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

    ...(disabledRoom
      ? []
      : [
          {
            id: 'room',
            title: 'Salas',
            type: 'item',
            url: '/rooms'
          }
        ]),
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
