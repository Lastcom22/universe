import { env } from '@/env.mjs';
import { type NavItemType } from '@/types';

const disabledRoom = env.NEXT_PUBLIC_CONFIG_DISABLED_ROOMS === 'true';

const pages: NavItemType = {
  id: 'cms',
  type: 'group',
  children: [
    {
      id: 'users',
      title: 'Usuarios',
      type: 'item',
      url: '/admin/users'
    },
    {
      id: 'ideas',
      title: 'Ideas',
      type: 'item',
      url: '/admin/ideas'
    },
    ...(disabledRoom
      ? []
      : [
          {
            id: 'room',
            title: 'Rooms',
            type: 'collapse',
            children: [
              {
                id: 'accessrequest',
                title: 'Access Request',
                type: 'item',
                url: '/admin/rooms/AccessRequests'
              },
              {
                id: 'rooms',
                title: 'Rooms',
                type: 'item',
                url: '/admin/rooms'
              }
            ]
          }
        ]),

    {
      id: 'categories',
      title: 'Categorías',
      type: 'item',
      url: '/admin/categories'
    },
    {
      id: 'status',
      title: 'Status',
      type: 'item',
      url: '/admin/status'
    },
    {
      id: 'comments',
      title: 'Comentarios',
      type: 'item',
      url: '/admin/comments'
    },
    {
      id: 'expert-area',
      title: 'Área Expertos',
      type: 'item',
      url: '/admin/expert-area'
    },
    {
      id: 'cms',
      title: 'CMS',
      type: 'collapse',
      children: [
        {
          id: 'page',
          title: 'CMS',
          type: 'item',
          url: '/admin/cms'
        },
        {
          id: 'cms-menu',
          title: 'CMS Menu',
          type: 'item',
          url: '/admin/cms/menu'
        },
        {
          id: 'cms-footer-menu',
          title: 'CMS Footer Menu',
          type: 'item',
          url: '/admin/cms/footerMenu'
        }
      ]
    },

    {
      id: 'config',
      title: 'config',
      type: 'collapse',
      children: [
        {
          id: 'Gbags',
          title: 'Group of bags',
          type: 'item',
          url: '/admin/config/groupOfBags'
        },
        {
          id: 'bags',
          title: 'Bags',
          type: 'item',
          url: '/admin/config/bags'
        },
        {
          id: 'cities',
          title: 'Cities',
          type: 'item',
          url: '/admin/config/cities'
        },
        {
          id: 'report_type',
          title: 'Abuse report type',
          type: 'item',
          url: '/admin/config/abuseReportType'
        },
        {
          id: 'reportedContent',
          title: 'Reported content',
          type: 'item',
          url: '/admin/config/reportedContent'
        },
        {
          id: 'tags',
          title: 'Tags',
          type: 'item',
          url: '/admin/config/tags'
        },
        {
          id: 'csv',
          title: 'CSV Reports',
          type: 'item',
          url: '/admin/config/CSV_Reports'
        },
        {
          id: 'language',
          title: 'Languages',
          type: 'item',
          url: '/admin/config/languages'
        },
        {
          id: 'notifications',
          title: 'Notifications',
          type: 'item',
          url: '/admin/config/notifications'
        },
        {
          id: 'roles',
          title: 'Roles',
          type: 'item',
          url: '/admin/config/roles'
        },
        {
          id: 'permissions',
          title: 'Permissions',
          type: 'item',
          url: '/admin/config/permissions'
        },
        {
          id: 'expert-area-forms',
          title: 'Expert Area Forms',
          type: 'item',
          url: '/admin/config/expertArea'
        },
        {
          id: 'karma',
          title: 'Karma',
          type: 'item',
          url: '/admin/config/karma'
        },
        {
          id: 'ideaExtraField',
          title: 'Idea Extra Field',
          type: 'item',
          url: '/admin/config/ideaExtraFields'
        },
        {
          id: 'userExtraField',
          title: 'User Extra Field',
          type: 'item',
          url: '/admin/config/userExtraFields'
        }
      ]
    },
    {
      id: 'portal',
      title: 'portal',
      target: true,
      type: 'item',
      url: '/ideation'
    }
  ]
};
export default pages;
