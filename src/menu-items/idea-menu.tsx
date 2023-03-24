import { type NavItemType } from '@/types';

const pages: NavItemType = {
	id: 'ideas',
	type: 'group',
	children: [
		{
			id: 'explore',
			title: 'Explorar Ideas',
			type: 'item',
			url: '/'
		},
		{
			id: 'councursos',
			title: 'Concursos',
			type: 'item',
			url: '/'
		},
		{
			id: 'room',
			title: 'Salas',
			type: 'item',
			url: '/'
		},
		{
			id: 'users',
			title: 'Usuarios',
			type: 'item',
			url: '/'
		},
		{
			id: 'how-it-works',
			title: '¿Cómo Funciona?',
			type: 'item',
			url: '/ideation'
		}
	]
}
export default pages