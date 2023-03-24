import { type NavItemType } from '@/types';

const pages: NavItemType = {
	id: 'ideas',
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
			type: 'item',
			url: '/admin/cms'
		},
		{
			id: 'config',
			title: 'Configuración',
			type: 'item',
			url: '/admin/config'
		}
	]
}
export default pages