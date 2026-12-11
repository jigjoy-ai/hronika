import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { digests } from "@/lib/digests"

export const metadata: Metadata = {
	title: "Weekly digest — hronika",
	description: "Notes on what shipped in Hronika, and what is coming next.",
	openGraph: {
		title: "Weekly digest — hronika",
		description: "Notes on what shipped in Hronika, and what is coming next.",
		url: "/digest",
	},
}

export default function DigestIndexPage() {
	return (
		<>
			<Header />
			<main className="relative flex flex-1 flex-col">
				<div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
				<section className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-20 sm:pt-28">
					<p className="inline-flex items-center gap-2 rounded-full border border-foreground bg-foreground px-3 py-1 font-mono text-xs uppercase tracking-wider text-white/80">
						<span className="h-1.5 w-1.5 rounded-full bg-accent" />
						weekly
					</p>
					<h1 className="mt-8 max-w-3xl text-5xl font-medium leading-[1.05] tracking-tight sm:text-7xl">
						Weekly digest<span className="text-accent">.</span>
					</h1>
					<p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
						What shipped, and what is coming next.
					</p>

					<ul className="mt-16 grid gap-6 lg:grid-cols-2">
						{digests.map((digest) => (
							<li key={digest.slug}>
								<Link
									href={`/digest/${digest.slug}`}
									className="flex h-full flex-col rounded-xl border border-black/[0.06] bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-12px_rgba(0,0,0,0.14)] transition-colors hover:border-foreground sm:p-10"
								>
									<p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">{digest.date}</p>
									<h2 className="mt-6 text-3xl font-medium tracking-tight">{digest.title}</h2>
									<p className="mt-4 text-lg leading-relaxed text-muted">{digest.summary}</p>
								</Link>
							</li>
						))}
					</ul>
				</section>
			</main>
			<Footer />
		</>
	)
}
