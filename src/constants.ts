import { type ReactElement } from "react";

export type LAYOUT_OPTIONS = 'widgets' | 'main' | 'minimal' | 'noauth' | 'cms'

export const LAYOUT = {
	widgets: 'widgets',
	main: 'main',
	noauth: 'noauth',
	minimal: 'minimal',
	cms: 'cms'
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