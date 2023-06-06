import { type NavItemType } from '@/types';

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
		{
			id: 'categories',
			title: 'Categorías',
			type: 'item',
			url: '/admin/categories'
		},
		{
			id: 'comments',
			title: 'Comentarios',
			type: 'item',
			url: '/admin/comments'
		},
		{
			id: 'expert-area',
			title: 'Área de expertos',
			type: 'item',
			url: '/admin/expert-area'
		},
		{
			id: 'cms',
			title: 'CMS',
			type: 'collapse',
			children: [
				{
					id: 'home',
					title: 'Home',
					type: 'item',
					url: '/admin/cms'
				}
			]
		},
		{
			id: 'config',
			title: 'Configuraaaación',
			type: 'collapse',
			children: [
				{
					id: 'cities',
					title: 'Cities',
					type: 'item',
					url: '/admin/config/cities'
				},
				{
					id: 'tags',
					title: 'Tags',
					type: 'item',
					url: '/admin/config/tags'
				},
				{
					id: 'language',
					title: 'Languages',
					type: 'item',
					url: '/admin/config/languages'
				},
				{
					id: 'karma',
					title: 'Karma',
					type: 'item',
					url: '/admin/config/karma'
				}
			]
		}
	]
}
export default pages