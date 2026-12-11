import Image from "next/image"
import Link from "next/link"
import { BrandLogo } from "./brand-logos"
import { discordUrl, docsUrl, githubUrl } from "@/lib/site"

// Only pages that exist today. Add links here as they ship.
const columns = [
	{
		title: "Product",
		links: [{ label: "Weekly digest", href: "/digest" }],
	},
	{
		title: "Developers",
		links: [
			{ label: "Developer Docs", href: docsUrl },
			{ label: "API Reference", href: `${docsUrl}/api-reference` },
			{ label: "GitHub", href: githubUrl },
		],
	},
]

export function Footer() {
	return (
		<footer className="bg-[#111113] text-white">
			<div className="mx-auto w-full max-w-[1600px] px-6 pb-10 pt-16 sm:pt-20 lg:px-10">
				<div className="grid gap-12 md:grid-cols-2">
					<div>
						<Image src="/hronika-horizontal-color-dark.svg" alt="hronika" width={132} height={28} />
						<p className="mt-5 text-sm text-white/60">Version control for AI agents.</p>
						<div className="mt-4 flex items-center gap-1">
							<a
								href={githubUrl}
								target="_blank"
								rel="noopener noreferrer"
								aria-label="Hronika on GitHub"
								title="GitHub"
								className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
							>
								<BrandLogo brand="github" fill="currentColor" className="h-5 w-5" />
							</a>
							<a
								href={discordUrl}
								target="_blank"
								rel="noopener noreferrer"
								aria-label="JigJoy on Discord"
								title="Discord"
								className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
							>
								<BrandLogo brand="discord" fill="currentColor" className="h-5 w-5" />
							</a>
						</div>
					</div>

					<nav className="grid w-fit grid-cols-2 gap-x-16 gap-y-10">
						{columns.map((col) => (
							<div key={col.title}>
								<p className="text-sm font-medium">{col.title}</p>
								<ul className="mt-5 space-y-3">
									{col.links.map((l) => (
										<li key={l.label}>
											{l.href.startsWith("/") ? (
												<Link href={l.href} className="text-sm text-white/60 transition-colors hover:text-white">
													{l.label}
												</Link>
											) : (
												<a
													href={l.href}
													target="_blank"
													rel="noopener noreferrer"
													className="text-sm text-white/60 transition-colors hover:text-white"
												>
													{l.label}
												</a>
											)}
										</li>
									))}
								</ul>
							</div>
						))}
					</nav>
				</div>

				<div className="mt-16 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:justify-between">
					<span>© 2026 hronika</span>
					<span>
						Made by <span className="text-white/70">JigJoy</span>
					</span>
				</div>
			</div>
		</footer>
	)
}
