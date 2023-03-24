import Head from "next/head"
import { ReactNode } from "react"

const CmsLayout = ({ children }: {children: ReactNode}) => {
	return <>
		<Head>
			<title>Admin Area</title>
			<link rel="icon" href="/favicon.png" />
		</Head>
		<div className="m-auto w-full">
			<main className="flex min-h-screen flex-col items-center bg-background">
			<div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
			</main>
		</div>
	</>
}

export default CmsLayout