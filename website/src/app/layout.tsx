import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
})

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
})

const title = "hronika — Version control for AI agents"
const description =
	"Hronika saves every inference and tool call as a checkpoint. If your agent's context gets messy or too long, you can step back to an earlier checkpoint."

export const metadata: Metadata = {
	metadataBase: new URL("https://www.hronika.io"),
	title,
	description,
	openGraph: {
		title,
		description,
		url: "/",
		siteName: "hronika",
		type: "website",
	},
	twitter: {
		card: "summary_large_image",
		title,
		description,
	},
}

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
			<body className="flex min-h-full flex-col font-sans">{children}</body>
		</html>
	)
}
