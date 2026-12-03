"use client"

import { useEffect, useRef, useState } from "react"
import { docsUrl, githubUrl } from "@/lib/site"

const items = [
	{ label: "Documentation", description: "Guides and concepts", href: docsUrl },
	{ label: "Quickstart", description: "Your first checkpoint in 2 minutes", href: `${docsUrl}/quickstart` },
	{ label: "API Reference", description: "The HTTP API, for any language", href: `${docsUrl}/api-reference` },
	{ label: "TypeScript SDK", description: "The hronika npm package", href: `${docsUrl}/typescript-sdk` },
	{ label: "GitHub", description: "Source code and issues", href: githubUrl },
]

export function DevelopersMenu() {
	const [open, setOpen] = useState(false)
	const ref = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!open) return
		const onClick = (e: MouseEvent) => {
			if (!ref.current?.contains(e.target as Node)) setOpen(false)
		}
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
		document.addEventListener("mousedown", onClick)
		document.addEventListener("keydown", onKey)
		return () => {
			document.removeEventListener("mousedown", onClick)
			document.removeEventListener("keydown", onKey)
		}
	}, [open])

	return (
		<div
			ref={ref}
			className="relative"
			onMouseEnter={() => setOpen(true)}
			onMouseLeave={() => setOpen(false)}
		>
			<button
				type="button"
				aria-expanded={open}
				aria-haspopup="menu"
				onClick={() => setOpen((v) => !v)}
				className="flex items-center gap-1 rounded-md px-3 py-2 text-sm text-foreground/80 transition-colors hover:text-foreground"
			>
				Developers
				<svg
					width="12"
					height="12"
					viewBox="0 0 12 12"
					aria-hidden
					className={`transition-transform ${open ? "rotate-180" : ""}`}
				>
					<path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
				</svg>
			</button>

			{open && (
				<div className="absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-2">
					<div role="menu" className="rounded-xl border border-line bg-white p-1.5 shadow-lg shadow-black/5">
						{items.map((item) => (
							<a
								key={item.label}
								role="menuitem"
								href={item.href}
								target="_blank"
								rel="noopener noreferrer"
								onClick={() => setOpen(false)}
								className="group flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-black/[0.04]"
							>
								<span>
									<span className="block text-sm font-medium">{item.label}</span>
									<span className="block text-xs text-muted">{item.description}</span>
								</span>
								<span aria-hidden className="mt-0.5 text-xs text-muted group-hover:text-accent">
									↗
								</span>
							</a>
						))}
					</div>
				</div>
			)}
		</div>
	)
}
