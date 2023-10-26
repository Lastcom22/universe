import { type ReactElement } from "react";

export type LAYOUT_OPTIONS = 'widgets' | 'main' | 'minimal' | 'noauth' | 'cms' | 'withoutMenu'

export const LAYOUT = {
	widgets: 'widgets',
	main: 'main',
	noauth: 'noauth',

	minimal: 'minimal',
	cms: 'cms',
	withoutMenu: 'withoutMenu'
}

export interface Props {
	children: ReactElement;
	variant?: string,
	guard?: string
}

export const GUARDS = {
	CMS: "cms",
	BACKOFFICE: "backoffice",
	ADMIN: "admin",
	AUTH: "auth"

} 