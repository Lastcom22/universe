import { type ReactElement } from "react";

export type LAYOUT_OPTIONS = 'widgets' | 'main' | 'minimal' | 'noauth' | 'cms' | 'analytics'

export const LAYOUT = {
	widgets: 'widgets',
	main: 'main',
	noauth: 'noauth',
	minimal: 'minimal',
	cms: 'cms',
	analytics: 'analytics'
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
	AUTH: "auth",
	Analytics: 'analytics'

} 