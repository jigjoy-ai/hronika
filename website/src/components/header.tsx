import Image from "next/image"
import Link from "next/link"
import { BrandLogo } from "./brand-logos"
import { DevelopersMenu } from "./developers-menu"
import { appUrl, githubUrl } from "@/lib/site"

export function Header() {
	return (
		<header className="sticky top-0 z-40 border-b border-line/70 bg-white/80 backdrop-blur-md">
			<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
				<div className="flex items-center gap-8">
					<Link href="/" aria-label="hronika home" className="flex items-center">
						<Image src="/hronika-horizontal-color.svg" alt="hronika" width={112} height={24} priority />
					</Link>
					<nav className="hidden items-center sm:flex">
						<Link
							href="/digest"
							className="rounded-md px-3 py-2 text-sm text-foreground/80 transition-colors hover:text-foreground"
						>
							Digest
						</Link>
						<DevelopersMenu />
					</nav>
				</div>
				<div className="flex items-center gap-2">
					<a
						href={githubUrl}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Hronika on GitHub"
						title="GitHub"
						className="hidden h-9 w-9 items-center justify-center rounded-full opacity-80 transition hover:bg-black/[0.04] hover:opacity-100 sm:flex"
					>
						<BrandLogo brand="github" className="h-5 w-5" />
					</a>
					<a
						href={appUrl}
						target="_blank"
						rel="noopener noreferrer"
						className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#e84a12]"
					>
						Start for free
					</a>
				</div>
			</div>
			<div className="flex items-center justify-center border-t border-line/70 sm:hidden">
				<Link href="/digest" className="px-3 py-2 text-sm text-foreground/80">
					Digest
				</Link>
				<DevelopersMenu />
			</div>
		</header>
	)
}
