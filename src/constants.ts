import { type ReactElement } from "react";

export type LAYOUT_OPTIONS = 'widgets' | 'main' | 'minimal' | 'noauth'

export const LAYOUT = {
	widgets: 'widgets',
	main: 'main',
	noauth: 'noauth',
	minimal: 'minimal'
}

export interface Props {
	children: ReactElement;
	variant?: string 
}