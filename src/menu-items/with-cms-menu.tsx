import { type NavItemType } from '@/types';

const pages: NavItemType = {
	id: 'cms',
	type: 'group',
	children: [
		{
			id: 'programa',
			title: 'El Programa',
			type: 'item',
			url: '/'
		},
		{
			id: 'intraemprendimiento',
			title: 'Intraemprendimiento',
			type: 'item',
			url: '/intrapreneurship'
		},
		{
			id: 'proyectos',
			title: 'Proyectos',
			type: 'item',
			url: '/'
		},
		{
			id: 'informes',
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
}
export default pages