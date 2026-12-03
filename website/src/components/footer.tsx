import Image from "next/image"
import { docsUrl, githubUrl } from "@/lib/site"

// Only pages that exist today. Add links here as they ship.
const columns = [
	{ title: "Product", links: [{ label: "GitHub", href: githubUrl }] },
	{
		title: "Developers",
		links: [
			{ label: "Developer Docs", href: docsUrl },
			{ label: "API Reference", href: `${docsUrl}/api-reference` },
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
					</div>

					<nav className="grid w-fit grid-cols-[repeat(2,minmax(9rem,auto))] gap-x-16 gap-y-10 sm:gap-x-24">
						{columns.map((col) => (
							<div key={col.title}>
								<p className="text-sm font-medium">{col.title}</p>
								<ul className="mt-5 space-y-3">
									{col.links.map((l) => (
										<li key={l.label}>
											<a
												href={l.href}
												target="_blank"
												rel="noopener noreferrer"
												className="text-sm text-white/60 transition-colors hover:text-white"
											>
												{l.label}
											</a>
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
