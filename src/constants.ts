import { type ReactElement } from "react";

type LAYOUT_OPTIONS = 'main' | 'minimal' | 'noauth'

export const LAYOUT = {
	main: 'main',
	noauth: 'noauth',
	minimal: 'minimal'
}

export interface Props {
	children: ReactElement;
	variant?: string 
}